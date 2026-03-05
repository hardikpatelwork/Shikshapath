export const streamLabels: Record<string, string> = {
    science_a: 'Science - A Group (Maths)',
    science_b: 'Science - B Group (Biology)',
    science_ab: 'Science - A&B Group',
    commerce: 'Commerce',
    arts: 'Arts',
};

export function getStreamLabel(stream?: string | null): string {
    if (!stream) return '';
    return streamLabels[stream] || stream;
}
