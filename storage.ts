import * as fs from "node:fs";
import * as path from "node:path";
import { Assignment } from "./Assignment";
import type { AssignmentData } from "./types";

const FILE_PATH: string = path.resolve(
    process.cwd(), "assignments.json"
);

export function loadAssignments(): Assignment[] {
    if (!fs.existsSync(FILE_PATH)) {
        return [];
    }

    const content: string = fs.readFileSync(
        FILE_PATH, "utf-8"
    );

    if (!content.trim()) {
        return [];
    }

    const data: AssignmentData[] = JSON.parse(content);

    if (!Array.isArray(data)) {
        throw new Error("Invalid assignment data.");
    }

    return data.map(item => new Assignment(
        item.id,
        item.title,
        item.course,
        item.dueDate,
        item.priority,
        item.completed
    ));
}

export function saveAssignments(
    assignments: Assignment[]
): void {
    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(assignments, null, 4),
        "utf-8"
    );
}