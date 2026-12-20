import { NextRequest, NextResponse } from "next/server";
import type { DataRequest, DataResponse } from "@/types/chat";

interface Project {
  id: string;
  name: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  createdAt: Date;
  updatedAt: Date;
}

const STORAGE_KEY = "atlas_projects";

function getProjects(): Project[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveProjects(projects: Project[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export async function POST(request: NextRequest) {
  try {
    const body: DataRequest = await request.json();
    const { action, resource, query, data, id, confirm } = body;

    if (resource !== "projects") {
      return NextResponse.json(
        { success: false, message: "Ressource non supportée", error: "Resource must be 'projects'" },
        { status: 400 }
      );
    }

    let projects = getProjects();

    switch (action) {
      case "search": {
        const results = projects.filter(
          (p) =>
            p.name.toLowerCase().includes((query || "").toLowerCase()) ||
            p.description.toLowerCase().includes((query || "").toLowerCase())
        );
        const response: DataResponse = {
          success: true,
          data: results,
          message: `${results.length} projet(s) trouvé(s)`,
        };
        return NextResponse.json(response);
      }

      case "create": {
        if (!confirm) {
          const response: DataResponse = {
            success: false,
            requiresConfirmation: true,
            message: `Confirmez-vous la création du projet "${data?.name}" ?`,
          };
          return NextResponse.json(response);
        }

        const newProject: Project = {
          id: crypto.randomUUID(),
          name: (data?.name as string) || "Nouveau projet",
          description: (data?.description as string) || "",
          status: (data?.status as Project["status"]) || "todo",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        projects.push(newProject);
        saveProjects(projects);

        const response: DataResponse = {
          success: true,
          data: newProject,
          message: `Projet "${newProject.name}" créé avec succès`,
        };
        return NextResponse.json(response);
      }

      case "update": {
        if (!id) {
          return NextResponse.json(
            { success: false, message: "ID requis", error: "ID is required" },
            { status: 400 }
          );
        }

        const index = projects.findIndex((p) => p.id === id);
        if (index === -1) {
          return NextResponse.json(
            { success: false, message: "Projet non trouvé", error: "Project not found" },
            { status: 404 }
          );
        }

        if (!confirm) {
          const response: DataResponse = {
            success: false,
            requiresConfirmation: true,
            message: `Confirmez-vous la modification du projet "${projects[index].name}" ?`,
          };
          return NextResponse.json(response);
        }

        projects[index] = {
          ...projects[index],
          ...data,
          updatedAt: new Date(),
        };
        saveProjects(projects);

        const response: DataResponse = {
          success: true,
          data: projects[index],
          message: `Projet "${projects[index].name}" mis à jour`,
        };
        return NextResponse.json(response);
      }

      case "delete": {
        if (!id) {
          return NextResponse.json(
            { success: false, message: "ID requis", error: "ID is required" },
            { status: 400 }
          );
        }

        const index = projects.findIndex((p) => p.id === id);
        if (index === -1) {
          return NextResponse.json(
            { success: false, message: "Projet non trouvé", error: "Project not found" },
            { status: 404 }
          );
        }

        if (!confirm) {
          const response: DataResponse = {
            success: false,
            requiresConfirmation: true,
            message: `Confirmez-vous la suppression du projet "${projects[index].name}" ?`,
          };
          return NextResponse.json(response);
        }

        const deleted = projects.splice(index, 1)[0];
        saveProjects(projects);

        const response: DataResponse = {
          success: true,
          data: deleted,
          message: `Projet "${deleted.name}" supprimé`,
        };
        return NextResponse.json(response);
      }

      default:
        return NextResponse.json(
          { success: false, message: "Action non supportée", error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Erreur data:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: "Internal server error" },
      { status: 500 }
    );
  }
}
