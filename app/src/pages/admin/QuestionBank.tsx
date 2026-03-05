import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, contentApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Plus,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  FileText,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

// CSV template header
const CSV_HEADERS = [
  'type', 'questionEn', 'questionGu', 'optionA', 'optionB', 'optionC', 'optionD',
  'correctOption', 'explanationEn', 'modelAnswerEn', 'marks', 'gsebSection', 'difficulty'
];

const CSV_TEMPLATE = `${CSV_HEADERS.join(',')}
mcq,"What is the SI unit of force?","બળનું SI એકમ શું છે?","Newton","Joule","Watt","Pascal",0,"The SI unit of force is Newton (N).","",1,A,medium
short,"Define electric current.","વિદ્યુત પ્રવાહની વ્યાખ્યા આપો.","","","","","","","Electric current is the rate of flow of charge through a conductor.",2,B1,easy
mcq,"Which of the following is a vector quantity?","નીચેમાંથી કઈ સદિશ રાશિ છે?","Speed","Mass","Velocity","Temperature",2,"Velocity has both magnitude and direction, so it is a vector quantity.","",1,A,medium`;

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSV(csvText: string, subjectId: string, unitId: string, chapterId: string) {
  const lines = csvText.split('\n').filter(l => l.trim());
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');

  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase().trim());
  const questions: any[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < 3) continue; // skip obviously short rows

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });

    const type = row.type || 'mcq';
    const options = type === 'mcq'
      ? [row.optiona || row['optiona'] || '', row.optionb || row['optionb'] || '', row.optionc || row['optionc'] || '', row.optiond || row['optiond'] || ''].filter(Boolean)
      : undefined;

    questions.push({
      subjectId,
      unitId: unitId || undefined,
      chapterId: chapterId || undefined,
      type,
      questionEn: row.questionen || row['questionen'] || '',
      questionGu: row.questiongu || row['questiongu'] || '',
      options,
      correctOption: type === 'mcq' ? parseInt(row.correctoption || '0') : undefined,
      explanationEn: row.explanationen || '',
      modelAnswerEn: row.modelansweren || '',
      marks: parseInt(row.marks || '1'),
      gsebSection: row.gsebsection || 'A',
      difficulty: row.difficulty || 'medium',
    });
  }

  return questions;
}

export default function QuestionBank() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState({ subjectId: 'all', type: 'all', isApproved: 'all' });
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [bulkTab, setBulkTab] = useState<'csv' | 'json'>('csv');
  const [bulkJsonText, setBulkJsonText] = useState('');
  const [bulkSubjectId, setBulkSubjectId] = useState('');
  const [bulkUnitId, setBulkUnitId] = useState('');
  const [bulkChapterId, setBulkChapterId] = useState('');
  const [parsedPreview, setParsedPreview] = useState<any[] | null>(null);
  const [parseError, setParseError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultQuestionState = {
    subjectId: '',
    type: 'mcq',
    questionEn: '',
    questionGu: '',
    options: ['', '', '', ''],
    correctOption: 0,
    explanationEn: '',
    modelAnswerEn: '',
    marks: 1,
    gsebSection: 'A',
  };

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(defaultQuestionState);


  const { data: questionsData, isLoading } = useQuery({
    queryKey: ['questions', page, filter],
    queryFn: () =>
      adminApi.getQuestions({
        page,
        limit: 20,
        subjectId: filter.subjectId !== 'all' ? filter.subjectId : undefined,
        type: filter.type !== 'all' ? filter.type : undefined,
        isApproved: filter.isApproved !== 'all' ? filter.isApproved : undefined,
      }).then((res) => res.data),
  });

  const { data: subjectsData } = useQuery({
    queryKey: ['admin-subjects'],
    queryFn: () => adminApi.getSubjects().then((res) => res.data),
  });

  const { data: unitsData } = useQuery({
    queryKey: ['units', bulkSubjectId],
    queryFn: () => contentApi.getUnits(bulkSubjectId).then((res) => res.data),
    enabled: !!bulkSubjectId,
  });

  const { data: chaptersData } = useQuery({
    queryKey: ['chapters', bulkSubjectId],
    queryFn: () => contentApi.getChapters(bulkSubjectId).then((res) => res.data),
    enabled: !!bulkSubjectId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: typeof currentQuestion) =>
      editingQuestionId
        ? adminApi.updateQuestion(editingQuestionId, data)
        : adminApi.createQuestion(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowCreateDialog(false);
      toast.success(editingQuestionId ? 'Question updated successfully' : 'Question created successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || `Failed to ${editingQuestionId ? 'update' : 'create'} question`);
    },
  });

  const bulkMutation = useMutation({
    mutationFn: (questions: unknown[]) => adminApi.bulkCreateQuestions(questions),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowBulkDialog(false);
      setParsedPreview(null);
      setBulkJsonText('');
      toast.success(res.data?.message || 'Questions uploaded successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to upload questions');
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      toast.success('Question approved');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      toast.success('Question deleted');
    },
  });

  const questions = questionsData?.questions || [];
  const subjects = subjectsData?.subjects || [];
  const bulkUnits = unitsData?.units || [];
  const bulkChapters = chaptersData?.chapters || [];
  const pagination = questionsData?.pagination;

  const handleSave = () => {
    saveMutation.mutate(currentQuestion);
  };

  const openCreateDialog = () => {
    setEditingQuestionId(null);
    setCurrentQuestion(defaultQuestionState);
    setShowCreateDialog(true);
  };

  const openEditDialog = (question: any) => {
    setEditingQuestionId(question.id);
    setCurrentQuestion({
      subjectId: question.subjectId || '',
      type: question.type || 'mcq',
      questionEn: question.questionEn || '',
      questionGu: question.questionGu || '',
      options: question.optionsJson ? JSON.parse(question.optionsJson) : ['', '', '', ''],
      correctOption: question.correctOption || 0,
      explanationEn: question.explanationEn || '',
      modelAnswerEn: question.modelAnswerEn || '',
      marks: question.marks || 1,
      gsebSection: question.gsebSection || 'A',
    });
    setShowCreateDialog(true);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        if (!bulkSubjectId) {
          setParseError('Please select a subject first');
          return;
        }
        const text = ev.target?.result as string;
        const parsed = parseCSV(text, bulkSubjectId, bulkUnitId, bulkChapterId);
        if (parsed.length === 0) {
          setParseError('No valid questions found in CSV');
          return;
        }
        setParsedPreview(parsed);
        setParseError('');
      } catch (err: any) {
        setParseError(err.message || 'Failed to parse CSV');
        setParsedPreview(null);
      }
    };
    reader.readAsText(file);
  };

  const handleJSONParse = () => {
    setParseError('');
    try {
      if (!bulkSubjectId) {
        setParseError('Please select a subject first');
        return;
      }
      const parsed = JSON.parse(bulkJsonText);
      const arr = Array.isArray(parsed) ? parsed : parsed.questions;
      if (!Array.isArray(arr) || arr.length === 0) {
        setParseError('JSON must be an array of questions or { questions: [...] }');
        return;
      }
      // Ensure subjectId is set on each
      const withSubject = arr.map((q: any) => ({
        ...q,
        subjectId: q.subjectId || bulkSubjectId,
        unitId: q.unitId || bulkUnitId || undefined,
        chapterId: q.chapterId || bulkChapterId || undefined,
        marks: q.marks || 1,
      }));
      setParsedPreview(withSubject);
    } catch (err: any) {
      setParseError('Invalid JSON: ' + err.message);
      setParsedPreview(null);
    }
  };

  const handleBulkSubmit = () => {
    if (!parsedPreview || parsedPreview.length === 0) return;
    bulkMutation.mutate(parsedPreview);
  };

  const downloadCSVTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'question_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Question Bank</h1>
          <p className="text-muted-foreground mt-1">
            Manage practice questions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="gap-2 font-semibold"
            onClick={() => {
              setShowBulkDialog(true);
              setParsedPreview(null);
              setParseError('');
              setBulkJsonText('');
            }}
          >
            <Upload className="h-4 w-4" />
            Bulk Upload
          </Button>
          <Button
            onClick={openCreateDialog}
            className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <Select
              value={filter.subjectId}
              onValueChange={(v) => setFilter({ ...filter, subjectId: v })}
            >
              <SelectTrigger className="w-48 rounded-xl">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map((s: any) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nameEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filter.type}
              onValueChange={(v) => setFilter({ ...filter, type: v })}
            >
              <SelectTrigger className="w-40 rounded-xl">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="mcq">MCQ</SelectItem>
                <SelectItem value="short">Short</SelectItem>
                <SelectItem value="long">Long</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filter.isApproved}
              onValueChange={(v) => setFilter({ ...filter, isApproved: v })}
            >
              <SelectTrigger className="w-40 rounded-xl">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="true">Approved</SelectItem>
                <SelectItem value="false">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {questions.map((question: any) => (
                  <TableRow key={question.id}>
                    <TableCell className="max-w-md">
                      <p className="truncate">{question.questionEn}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{question.type.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>{question.subject?.nameEn}</TableCell>
                    <TableCell>{question.marks}</TableCell>
                    <TableCell>
                      {question.isApproved ? (
                        <Badge className="bg-green-100 text-green-700">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approved
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <XCircle className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {!question.isApproved && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => approveMutation.mutate(question.id)}
                          >
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(question)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(question.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-4">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create Single Question Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingQuestionId ? 'Edit Question' : 'Add New Question'}
            </DialogTitle>
            <DialogDescription>
              {editingQuestionId ? 'Modify this practice question' : 'Create a new practice question'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select
                  value={currentQuestion.subjectId}
                  onValueChange={(v) => setCurrentQuestion({ ...currentQuestion, subjectId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s: any) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={currentQuestion.type}
                  onValueChange={(v: any) => setCurrentQuestion({ ...currentQuestion, type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="short">Short Answer</SelectItem>
                    <SelectItem value="long">Long Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Question (English)</Label>
              <textarea
                className="w-full p-3 border rounded-xl min-h-[80px] bg-background text-sm"
                value={currentQuestion.questionEn}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, questionEn: e.target.value })}
                placeholder="Enter the question..."
              />
            </div>

            <div className="space-y-2">
              <Label>Question (Gujarati)</Label>
              <textarea
                className="w-full p-3 border rounded-xl min-h-[80px] bg-background text-sm"
                value={currentQuestion.questionGu}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, questionGu: e.target.value })}
                placeholder="ગુજરાતીમાં પ્રશ્ન દાખલ કરો..."
              />
            </div>

            {currentQuestion.type === 'mcq' && (
              <>
                <div className="space-y-2">
                  <Label>Options</Label>
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...currentQuestion.options];
                          newOptions[index] = e.target.value;
                          setCurrentQuestion({ ...currentQuestion, options: newOptions });
                        }}
                        placeholder={`Option ${index + 1}`}
                        className="rounded-xl"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label>Correct Answer</Label>
                  <Select
                    value={currentQuestion.correctOption.toString()}
                    onValueChange={(v) => setCurrentQuestion({ ...currentQuestion, correctOption: parseInt(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currentQuestion.options.map((_, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          Option {String.fromCharCode(65 + index)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Explanation</Label>
                  <textarea
                    className="w-full p-3 border rounded-xl min-h-[80px] bg-background text-sm"
                    value={currentQuestion.explanationEn}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanationEn: e.target.value })}
                    placeholder="Explain the correct answer..."
                  />
                </div>
              </>
            )}

            {(currentQuestion.type === 'short' || currentQuestion.type === 'long') && (
              <div className="space-y-2">
                <Label>Model Answer</Label>
                <textarea
                  className="w-full p-3 border rounded-xl min-h-[120px] bg-background text-sm"
                  value={currentQuestion.modelAnswerEn}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, modelAnswerEn: e.target.value })}
                  placeholder="Enter the model answer..."
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Marks</Label>
                <Select
                  value={currentQuestion.marks.toString()}
                  onValueChange={(v) => setCurrentQuestion({ ...currentQuestion, marks: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Mark</SelectItem>
                    <SelectItem value="2">2 Marks</SelectItem>
                    <SelectItem value="3">3 Marks</SelectItem>
                    <SelectItem value="5">5 Marks</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>GSEB Section</Label>
                <Select
                  value={currentQuestion.gsebSection}
                  onValueChange={(v: any) => setCurrentQuestion({ ...currentQuestion, gsebSection: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Section A (MCQ)</SelectItem>
                    <SelectItem value="B1">Section B1 (Short - 2m)</SelectItem>
                    <SelectItem value="B2">Section B2 (Short - 3m)</SelectItem>
                    <SelectItem value="C">Section C (Long - 5m)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending || !currentQuestion.subjectId || !currentQuestion.questionEn}
              className="admin-gradient text-white border-0"
            >
              {saveMutation.isPending ? 'Saving...' : (editingQuestionId ? 'Save Changes' : 'Create Question')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Upload Dialog */}
      <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Bulk Upload Questions
            </DialogTitle>
            <DialogDescription>
              Upload multiple questions at once via CSV file or JSON
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Subject Selection */}
            <div className="space-y-2">
              <Label className="font-semibold">Target Subject *</Label>
              <Select value={bulkSubjectId} onValueChange={(v) => {
                setBulkSubjectId(v);
                setBulkUnitId('');
                setBulkChapterId('');
              }}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select subject for all questions" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-semibold text-muted-foreground">Select Unit (Optional)</Label>
                <Select value={bulkUnitId} onValueChange={(v) => {
                  setBulkUnitId(v === 'none' ? '' : v);
                  setBulkChapterId('');
                }} disabled={!bulkSubjectId}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="All Units" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">All Units</SelectItem>
                    {bulkUnits.map((u: any) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-muted-foreground">Select Chapter (Optional)</Label>
                <Select value={bulkChapterId} onValueChange={(v) => setBulkChapterId(v === 'none' ? '' : v)} disabled={!bulkSubjectId}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="All Chapters" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">All Chapters</SelectItem>
                    {bulkChapters
                      .filter((c: any) => !bulkUnitId || c.unitId === bulkUnitId)
                      .map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nameEn}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tab Buttons */}
            <div className="flex gap-2 p-1 bg-muted rounded-xl">
              <button
                onClick={() => { setBulkTab('csv'); setParsedPreview(null); setParseError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${bulkTab === 'csv' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <FileSpreadsheet className="h-4 w-4" />
                CSV Upload
              </button>
              <button
                onClick={() => { setBulkTab('json'); setParsedPreview(null); setParseError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${bulkTab === 'json' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <FileText className="h-4 w-4" />
                JSON Paste
              </button>
            </div>

            {/* CSV Tab */}
            {bulkTab === 'csv' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 rounded-xl"
                    onClick={downloadCSVTemplate}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Template
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    Download the CSV template with sample data and headers
                  </span>
                </div>

                <div
                  className="border-2 border-dashed border-border/70 rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="font-semibold text-sm">Click to upload CSV file</p>
                  <p className="text-xs text-muted-foreground mt-1">Supports .csv files up to 500 questions</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleCSVUpload}
                  />
                </div>
              </div>
            )}

            {/* JSON Tab */}
            {bulkTab === 'json' && (
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Paste JSON array of questions
                  </Label>
                  <textarea
                    className="w-full p-3 border rounded-xl min-h-[180px] bg-background text-sm font-mono mt-2"
                    value={bulkJsonText}
                    onChange={(e) => setBulkJsonText(e.target.value)}
                    placeholder={`[\n  {\n    "type": "mcq",\n    "questionEn": "What is the SI unit of force?",\n    "options": ["Newton", "Joule", "Watt", "Pascal"],\n    "correctOption": 0,\n    "marks": 1,\n    "gsebSection": "A"\n  }\n]`}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-xl"
                  onClick={handleJSONParse}
                  disabled={!bulkJsonText.trim() || !bulkSubjectId}
                >
                  Parse JSON
                </Button>
              </div>
            )}

            {/* Error Message */}
            {parseError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Preview */}
            {parsedPreview && parsedPreview.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-semibold text-sm">
                    Preview — {parsedPreview.length} question{parsedPreview.length > 1 ? 's' : ''} found
                  </h4>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Ready to upload
                  </Badge>
                </div>
                <div className="border rounded-xl overflow-hidden max-h-[200px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8">#</TableHead>
                        <TableHead>Question</TableHead>
                        <TableHead className="w-20">Type</TableHead>
                        <TableHead className="w-16">Marks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedPreview.slice(0, 10).map((q, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-muted-foreground text-xs">{i + 1}</TableCell>
                          <TableCell className="text-sm truncate max-w-xs">{q.questionEn || q.questionGu}</TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{q.type?.toUpperCase()}</Badge></TableCell>
                          <TableCell className="text-xs">{q.marks}</TableCell>
                        </TableRow>
                      ))}
                      {parsedPreview.length > 10 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-2">
                            ...and {parsedPreview.length - 10} more questions
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowBulkDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleBulkSubmit}
              disabled={!parsedPreview || parsedPreview.length === 0 || bulkMutation.isPending}
              className="admin-gradient text-white border-0 gap-2 font-semibold"
            >
              {bulkMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload {parsedPreview?.length || 0} Questions
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
