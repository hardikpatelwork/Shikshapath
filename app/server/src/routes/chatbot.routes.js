const express = require('express');
const { z } = require('zod');
const { db } = require('../db');
const { chatbotSessions, chatbotMessages, subjects, chapters } = require('../db/schema');
const { eq, and, desc } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');

const router = express.Router();

// Validation schemas
const createSessionSchema = z.object({
  subjectId: z.string().uuid().optional(),
  chapterId: z.string().uuid().optional(),
  mode: z.enum(['chapter', 'subject', 'general']).default('general'),
  language: z.enum(['en', 'gu']).default('en'),
});

const sendMessageSchema = z.object({
  message: z.string().min(1).max(2000),
});

// Mock Claude API response (for dev without API key)
async function mockClaudeResponse(message, context, language) {
  // Simulate streaming delay
  const responses = {
    en: `I understand your question about "${context.subject || 'this topic'}". Let me help you understand this concept step by step.\n\nBased on the GSEB curriculum, here's what you need to know:\n\n1. First, let's break down the problem\n2. Identify the key concepts involved\n3. Apply the relevant formulas/theories\n4. Work through the solution\n\nWould you like me to explain any specific part in more detail?`,
    gu: `હું "${context.subject || 'આ વિષય'}" વિશે તમારા પ્રશ્નને સમજું છું. ચાલો આ ખ્યાલને પગલે પગલે સમજીએ.\n\nGSEB અભ્યાસક્રમના આધારે, અહીં તમારે જાણવા જેવું છે:\n\n1. પહેલાં, સમસ્યાને તોડીએ\n2. સંબંધિત મુખ્ય ખ્યાલો ઓળખીએ\n3. સંબંધિત સૂત્રો/સિદ્ધાંતો લાગુ કરીએ\n4. ઉકેલ તરફ આગળ વધીએ\n\nશું તમે કોઈ ચોક્કસ ભાગ વિશે વધુ વિગતવાર સમજવા માંગો છો?`,
  };

  return responses[language] || responses.en;
}

/**
 * @route POST /api/chatbot/session
 * @desc Create a new chatbot session
 */
router.post('/session', authenticate, async (req, res, next) => {
  try {
    const data = createSessionSchema.parse(req.body);
    const studentId = req.user.id;

    // Get context info
    let subjectName = null;
    let chapterName = null;

    if (data.subjectId) {
      const subject = await db.query.subjects.findFirst({
        where: eq(subjects.id, data.subjectId),
      });
      subjectName = data.language === 'gu' ? subject?.nameGu : subject?.nameEn;
    }

    if (data.chapterId) {
      const chapter = await db.query.chapters.findFirst({
        where: eq(chapters.id, data.chapterId),
      });
      chapterName = data.language === 'gu' ? chapter?.nameGu : chapter?.nameEn;
    }

    // Create session
    const sessionId = require('crypto').randomUUID();
    await db.insert(chatbotSessions).values({
      id: sessionId,
      studentId,
      subjectId: data.subjectId,
      chapterId: data.chapterId,
      mode: data.mode,
      language: data.language,
    });

    // Add system message
    const systemPrompt = data.language === 'gu'
      ? `તમે ShikhshaPath માં એક સહાયક શિક્ષક છો. વિદ્યાર્થી ${subjectName || 'સામાન્ય વિષયો'} વિશે પ્રશ્નો પૂછી રહ્યો છે.${chapterName ? ` વર્તમાન અધ્યાય: ${chapterName}` : ''}\n\nGSEB અભ્યાસક્રમના આધારે સ્પષ્ટ, સરળ સમજૂતી આપો. જરૂર પડ્યે ઉદાહરણો વાપરો.`
      : `You are a helpful tutor on ShikhshaPath. The student is asking about ${subjectName || 'general topics'}.${chapterName ? ` Current chapter: ${chapterName}` : ''}\n\nProvide clear, simple explanations based on the GSEB curriculum. Use examples where helpful.`;

    await db.insert(chatbotMessages).values({
      id: require('crypto').randomUUID(),
      sessionId,
      role: 'system',
      content: systemPrompt,
    });

    res.status(201).json({
      sessionId,
      subject: subjectName,
      chapter: chapterName,
      language: data.language,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/chatbot/session/:sessionId/message
 * @desc Send a message and get AI response (streaming)
 */
router.post('/session/:sessionId/message', authenticate, async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { message } = sendMessageSchema.parse(req.body);
    const studentId = req.user.id;

    // Verify session belongs to student
    const session = await db.query.chatbotSessions.findFirst({
      where: and(
        eq(chatbotSessions.id, sessionId),
        eq(chatbotSessions.studentId, studentId)
      ),
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    // Save user message
    await db.insert(chatbotMessages).values({
      id: require('crypto').randomUUID(),
      sessionId,
      role: 'user',
      content: message,
    });

    // Get conversation history
    const history = await db.query.chatbotMessages.findMany({
      where: eq(chatbotMessages.sessionId, sessionId),
      orderBy: (chatbotMessages, { asc }) => [asc(chatbotMessages.createdAt)],
      limit: 20,
    });

    // Build context
    const context = {
      subject: session.subjectId,
      chapter: session.chapterId,
      mode: session.mode,
    };

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullResponse = '';

    // Check if we have Claude API key
    if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'sk-ant-xxxxxxxxxxxx') {
      try {
        // Call Claude API with streaming
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': process.env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-6',
            max_tokens: 2000,
            messages: history.map(h => ({
              role: h.role === 'system' ? 'assistant' : h.role,
              content: h.content,
            })).concat([{ role: 'user', content: message }]),
            stream: true,
          }),
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                res.write('data: [DONE]\n\n');
              } else {
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.delta?.text) {
                    fullResponse += parsed.delta.text;
                    res.write(`data: ${JSON.stringify({ text: parsed.delta.text })}\n\n`);
                  }
                } catch (e) {
                  // Ignore parse errors
                }
              }
            }
          }
        }
      } catch (apiError) {
        console.error('Claude API error:', apiError);
        // Fall back to mock response
        const mockResponse = await mockClaudeResponse(message, context, session.language);
        fullResponse = mockResponse;

        // Stream mock response word by word
        const words = mockResponse.split(' ');
        for (const word of words) {
          const chunk = JSON.stringify({ text: `${word} ` });
          res.write(`data: ${chunk}\n\n`);
          await new Promise(r => setTimeout(r, 50));
        }
        res.write('data: [DONE]\n\n');
      }
    } else {
      // Use mock response for dev
      const mockResponse = await mockClaudeResponse(message, context, session.language);
      fullResponse = mockResponse;

      // Stream mock response word by word
      const words = mockResponse.split(' ');
      for (const word of words) {
        const chunk = JSON.stringify({ text: `${word} ` });
        res.write(`data: ${chunk}\n\n`);
        await new Promise(r => setTimeout(r, 50));
      }
      res.write('data: [DONE]\n\n');
    }

    // Save assistant message
    await db.insert(chatbotMessages).values({
      id: require('crypto').randomUUID(),
      sessionId,
      role: 'assistant',
      content: fullResponse,
    });

    // Update session
    await db.update(chatbotSessions)
      .set({
        lastMessageAt: new Date().toISOString(),
        messageCount: session.messageCount + 2,
      })
      .where(eq(chatbotSessions.id, sessionId));

    res.end();
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/chatbot/session/:sessionId/history
 * @desc Get chat history for a session
 */
router.get('/session/:sessionId/history', authenticate, async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const studentId = req.user.id;

    const session = await db.query.chatbotSessions.findFirst({
      where: and(
        eq(chatbotSessions.id, sessionId),
        eq(chatbotSessions.studentId, studentId)
      ),
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    const messages = await db.query.chatbotMessages.findMany({
      where: eq(chatbotMessages.sessionId, sessionId),
      orderBy: (chatbotMessages, { asc }) => [asc(chatbotMessages.createdAt)],
    });

    res.json({
      session,
      messages: messages.filter(m => m.role !== 'system'),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/chatbot/sessions
 * @desc Get all sessions for current user
 */
router.get('/sessions', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const sessions = await db.query.chatbotSessions.findMany({
      where: eq(chatbotSessions.studentId, studentId),
      orderBy: [desc(chatbotSessions.lastMessageAt)],
      with: {
        subject: true,
        chapter: true,
      },
    });

    res.json({ sessions });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/chatbot/message/:messageId/rate
 * @desc Rate a message (thumbs up/down)
 */
router.patch('/message/:messageId/rate', authenticate, async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { wasHelpful } = z.object({
      wasHelpful: z.boolean(),
    }).parse(req.body);

    await db.update(chatbotMessages)
      .set({ wasHelpful })
      .where(eq(chatbotMessages.id, messageId));

    res.json({ message: 'Feedback recorded' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
