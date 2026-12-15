import { Assignment } from "./Assignment";
import type { Priority, AssignmentStatistics } from "./types";

export class AssignmentManager {
    private assignments: Assignment[] = [];

    constructor(assignments: Assignment[] = []) {
        this.assignments = assignments;
    }

    addAssignment(
        title: string,
        course: string,
        dueDate: string,
        priority: Priority
    ): Assignment {
        if (!title.trim() || !course.trim()) {
            throw new Error("Title and course cannot be empty.");
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
            throw new Error("Use the YYYY-MM-DD date format.");
        }

        const date = new Date(dueDate + "T00:00:00Z");

        if (
            isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dueDate
        ) {
            throw new Error("Invalid due date.");
        }

        if (!["Low", "Medium", "High"].includes(priority)) {
            throw new Error("Invalid priority.");
        }

        const id = this.assignments.length === 0
            ? 1
            : Math.max(...this.assignments.map(a => a.id)) + 1;

        const assignment = new Assignment(
            id, title, course, dueDate, priority
        );

        this.assignments.push(assignment);

        return assignment;
    }

    getAllAssignments(): Assignment[] {
        return [...this.assignments];
    }

    findAssignment(id: number): Assignment {
        const assignment = this.assignments.find(
            a => a.id === id
        );

        if (!assignment) {
            throw new Error("Assignment not found.");
        }

        return assignment;
    }

    editAssignment(
        id: number,
        title: string,
        course: string,
        dueDate: string,
        priority: Priority
    ): void {
        const assignment = this.findAssignment(id);

        if (!title.trim() || !course.trim()) {
            throw new Error("Title and course cannot be empty.");
        }

        const date = new Date(dueDate + "T00:00:00Z");

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
            isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dueDate
        ) {
            throw new Error("Invalid due date.");
        }

        if (!["Low", "Medium", "High"].includes(priority)) {
            throw new Error("Invalid priority.");
        }

        assignment.title = title;
        assignment.course = course;
        assignment.dueDate = dueDate;
        assignment.priority = priority;
    }

    deleteAssignment(id: number): void {
        this.findAssignment(id);

        this.assignments = this.assignments.filter(
            a => a.id !== id
        );
    }

    completeAssignment(id: number): void {
        this.findAssignment(id).markCompleted();
    }

    searchAssignments(keyword: string): Assignment[] {
        const search = keyword.toLowerCase();

        return this.assignments.filter(a =>
            a.title.toLowerCase().includes(search) ||
            a.course.toLowerCase().includes(search)
        );
    }

    filterByPriority(priority: Priority): Assignment[] {
        return this.assignments.filter(
            a => a.priority === priority
        );
    }

    getUpcomingAssignments(): Assignment[] {
        return this.assignments
            .filter(a => !a.completed && !a.isOverdue())
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    }

    getStatistics(): AssignmentStatistics {
        const total: number = this.assignments.length;

        const completed: number = this.assignments.filter(
            a => a.completed
        ).length;

        const pending: number = total - completed;

        return [total, completed, pending];
    }
}