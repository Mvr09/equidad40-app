import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    getPatients,
    getClusterSummary,
    getCorrelations,
    type PatientServer
} from "./csvStore.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distPath = path.resolve(__dirname, "..", "dist");
const indexHtmlPath = path.join(distPath, "index.html");

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
    res.json({
        ok: true,
        service: "equidad40-api",
        dataPath: path.resolve(process.cwd(), "public", "data"),
        hasDist: fs.existsSync(distPath),
        hasIndexHtml: fs.existsSync(indexHtmlPath)
    });
});

app.get("/api/patients", (_req, res) => {
    try {
        const patients: PatientServer[] = getPatients();
        res.json(patients);
    } catch (error) {
        console.error("Error en /api/patients:", error);
        res.status(500).json({
            error: "No se pudieron cargar los pacientes",
            detail: error instanceof Error ? error.message : String(error)
        });
    }
});

app.get("/api/patients/:id", (req, res) => {
    try {
        const patients: PatientServer[] = getPatients();

        const patient = patients.find(
            (p: PatientServer) => String(p.paciente_id) === String(req.params.id)
        );

        if (!patient) {
            res.status(404).json({
                error: "Paciente no encontrado"
            });
            return;
        }

        res.json(patient);
    } catch (error) {
        console.error("Error en /api/patients/:id:", error);
        res.status(500).json({
            error: "No se pudo cargar el paciente",
            detail: error instanceof Error ? error.message : String(error)
        });
    }
});

app.get("/api/patients/:id/similar", (req, res) => {
    try {
        const patients: PatientServer[] = getPatients();

        const patient = patients.find(
            (p: PatientServer) => String(p.paciente_id) === String(req.params.id)
        );

        if (!patient) {
            res.status(404).json({
                error: "Paciente no encontrado"
            });
            return;
        }

        const similarIds = String(patient.pacientes_similares_top5 ?? "")
            .split("|")
            .filter(Boolean);

        const similar = patients.filter((p: PatientServer) =>
            similarIds.includes(String(p.paciente_id))
        );

        res.json(similar);
    } catch (error) {
        console.error("Error en /api/patients/:id/similar:", error);
        res.status(500).json({
            error: "No se pudieron cargar pacientes similares",
            detail: error instanceof Error ? error.message : String(error)
        });
    }
});

app.get("/api/clusters", (_req, res) => {
    try {
        res.json(getClusterSummary());
    } catch (error) {
        console.error("Error en /api/clusters:", error);
        res.status(500).json({
            error: "No se pudieron cargar los clusters",
            detail: error instanceof Error ? error.message : String(error)
        });
    }
});

app.get("/api/correlations", (_req, res) => {
    try {
        res.json(getCorrelations());
    } catch (error) {
        console.error("Error en /api/correlations:", error);
        res.status(500).json({
            error: "No se pudieron cargar las correlaciones",
            detail: error instanceof Error ? error.message : String(error)
        });
    }
});

if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
}

app.use((req, res) => {
    if (req.path.startsWith("/api")) {
        res.status(404).json({
            error: "Endpoint no encontrado"
        });
        return;
    }

    if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
        return;
    }

    res.status(200).send(
        "Equidad 4.0 API activa. En desarrollo abre el frontend en http://localhost:5173"
    );
});

app.listen(port, "0.0.0.0", () => {
    console.log(`Equidad 4.0 app listening on port ${port}`);
});