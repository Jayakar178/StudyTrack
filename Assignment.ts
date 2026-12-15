import type { AssignmentData, Priority } from "./types";

export class Assignment implements AssignmentData {
    constructor(
        public id: number,
        public title: string,
        public course: string,
        public dueDate: string,
        public priority: Priority,
        public completed: boolean = false
    ) {}

    markCompleted(): void {
        this.completed = true;
    }

    isOverdue(): boolean {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(this.dueDate + "T00:00:00");

        return !this.completed && deadline < today;
    }

    getStatus(): string {
        if (this.completed) {
            return "Completed";
        }

        if (this.isOverdue()) {
            return "Overdue";
        }

        return "Pending";
    }
}