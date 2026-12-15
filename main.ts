import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Assignment } from "./Assignment";
import { AssignmentManager } from "./AssignmentManager";
import { loadAssignments, saveAssignments } from "./storage";
import type { Priority } from "./types";

const rl = readline.createInterface({
    input: stdin,
    output: stdout
});

async function ask(question: string): Promise<string> {
    return (await rl.question(question)).trim();
}

async function askPriority(): Promise<Priority> {
    const priority = await ask(
        "Priority (Low/Medium/High): "
    );

    switch (priority.toLowerCase()) {
        case "low":
            return "Low";
        case "medium":
            return "Medium";
        case "high":
            return "High";
        default:
            throw new Error("Invalid priority.");
    }
}

async function askId(): Promise<number> {
    const id = Number(await ask("Assignment ID: "));

    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Invalid assignment ID.");
    }

    return id;
}

function displayAssignments(
    assignments: Assignment[]
): void {
    if (assignments.length === 0) {
        console.log("\nNo assignments found.");
        return;
    }

    console.table(assignments.map(a => ({
        ID: a.id,
        Title: a.title,
        Course: a.course,
        Deadline: a.dueDate,
        Priority: a.priority,
        Status: a.getStatus()
    })));
}

function displayMenu(): void {
    console.log(`
====================================
            STUDYTRACK
      Student Assignment Manager
====================================

1. Add assignment
2. View all assignments
3. Edit assignment
4. Delete assignment
5. Mark assignment as completed
6. Search assignments
7. Filter by priority
8. View upcoming deadlines
9. View assignment statistics
10. Save and exit

====================================
`);
}

async function main(): Promise<void> {
    try {
        const manager = new AssignmentManager(
            loadAssignments()
        );

        let running: boolean = true;

        while (running) {
            displayMenu();

            const choice: string = await ask(
                "Enter your choice: "
            );

            try {
                switch (choice) {
                    case "1": {
                        const title = await ask("Title: ");
                        const course = await ask("Course: ");
                        const date = await ask(
                            "Due date (YYYY-MM-DD): "
                        );
                        const priority = await askPriority();

                        manager.addAssignment(
                            title, course, date, priority
                        );

                        console.log("Assignment added.");
                        break;
                    }

                    case "2":
                        displayAssignments(
                            manager.getAllAssignments()
                        );
                        break;

                    case "3": {
                        const id = await askId();
                        manager.findAssignment(id);

                        const title = await ask("New title: ");
                        const course = await ask("New course: ");
                        const date = await ask(
                            "New due date (YYYY-MM-DD): "
                        );
                        const priority = await askPriority();

                        manager.editAssignment(
                            id, title, course, date, priority
                        );

                        console.log("Assignment updated.");
                        break;
                    }

                    case "4": {
                        const id = await askId();
                        manager.deleteAssignment(id);
                        console.log("Assignment deleted.");
                        break;
                    }

                    case "5": {
                        const id = await askId();
                        manager.completeAssignment(id);
                        console.log("Assignment completed.");
                        break;
                    }

                    case "6": {
                        const keyword = await ask(
                            "Search keyword: "
                        );

                        displayAssignments(
                            manager.searchAssignments(keyword)
                        );
                        break;
                    }

                    case "7": {
                        const priority = await askPriority();

                        displayAssignments(
                            manager.filterByPriority(priority)
                        );
                        break;
                    }

                    case "8":
                        displayAssignments(
                            manager.getUpcomingAssignments()
                        );
                        break;

                    case "9": {
                        const [total, completed, pending] =
                            manager.getStatistics();

                        console.log("\nAssignment Statistics");
                        console.log("---------------------");
                        console.log(`Total: ${total}`);
                        console.log(`Completed: ${completed}`);
                        console.log(`Pending: ${pending}`);

                        const percentage: number = total === 0
                            ? 0
                            : (completed / total) * 100;

                        console.log(
                            `Completion: ${percentage.toFixed(1)}%`
                        );
                        break;
                    }

                    case "10":
                        saveAssignments(
                            manager.getAllAssignments()
                        );
                        console.log("Assignments saved. Goodbye!");
                        running = false;
                        break;

                    default:
                        console.log("Invalid menu option.");
                }
            } catch (error) {
                console.log(
                    error instanceof Error
                        ? `Error: ${error.message}`
                        : "An unexpected error occurred."
                );
            }

            if (running) {
                await ask("\nPress Enter to continue...");
            }
        }
    } catch (error) {
        console.error("Application error:", error);
        process.exitCode = 1;
    } finally {
        rl.close();
    }
}

main();