export type Priority = "Low" | "Medium" | "High";

export interface AssignmentData {
    id: number;
    title: string;
    course: string;
    dueDate: string;
    priority: Priority;
    completed: boolean;
}

export type AssignmentStatistics = [
    total: number,
    completed: number,
    pending: number
];