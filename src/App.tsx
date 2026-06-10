import { useEffect, useMemo, useState } from "react";
import { Disclaimer } from "./components/Disclaimer";
import { fetchClusters, fetchCorrelations, fetchPatients } from "./lib/api";
import { Clusters } from "./pages/Clusters";
import { Comparator } from "./pages/Comparator";
import { Correlations } from "./pages/Correlations";
import { DataPage } from "./pages/Data";
import { Dashboard } from "./pages/Dashboard";
import { Equity } from "./pages/Equity";
import { Overview } from "./pages/Overview";
import { PatientMap } from "./pages/PatientMap";
import { PatientPage } from "./pages/Patient";
import type { ClusterSummary, CorrelationPair, Patient } from "./types";

type Page =
    | "dashboard"
    | "overview"
    | "equity"
    | "clusters"
    | "comparator"
    | "map"
    | "patient"
    | "correlations"
    | "data";

export default function App() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [clusters, setClusters] = useState<ClusterSummary[]>([]);
    const [correlations, setCorrelations] = useState<CorrelationPair[]>([]);
    const [page, setPage] = useState<Page>("dashboard");
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [territorio, setTerritorio] = useState("todos");
    const [ruralidad, setRuralidad] = useState("todos");
    const [ruta, setRuta] = useState("todos");
    const [cluster, setCluster] = useState("todos");
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([fetchPatients(), fetchClusters(), fetchCorrelations()])
            .then(([patientsData, clustersData, correlationsData]) => {
                setPatients(patientsData);
                setClusters(clustersData);
                setCorrelations(correlationsData);
            })
            .catch((error: unknown) => {
                setLoadError(error instanceof Error ? error.message : "Error cargando datos");
            });
    }, []);

    const territorios = useMemo(() => {
        return Array.from(new Set(patients.map((p) => p.territorio).filter(Boolean))).sort();
    }, [patients]);

    const rutas = useMemo(() => {
        return Array.from(new Set(patients.map((p) => p.ruta_recomendada).filter(Boolean))).sort();
    }, [patients]);

    const clustersDisponibles = useMemo(() => {
        return Array.from(new Set(patients.map((p) => String(p.cluster_perfil)).filter(Boolean))).sort();
    }, [patients]);

    const filteredPatients = useMemo(() => {
        return patients.filter((p) => {
            const okTerritorio = territorio === "todos" || p.territorio === territorio;
            const okRuralidad = ruralidad === "todos" || p.ruralidad === ruralidad;
            const okRuta = ruta === "todos" || p.ruta_recomendada === ruta;
            const okCluster = cluster === "todos" || String(p.cluster_perfil) === cluster;
            return okTerritorio && okRuralidad && okRuta && okCluster;
        });
    }, [patients, territorio, ruralidad, ruta, cluster]);

    function goToPatient(patientId: string) {
        setSelectedPatientId(patientId);
        setPage("patient");
    }

    return (
        <div className="app-shell">
            <header className="app-header">
                <div className="container header-inner">
                    <div className="header-top">
                        <div>
                            <h1 className="title">Equidad 4.0</h1>
                            <p className="subtitle">
                                Dashboard descriptivo para explorar prioridad relativa, barreras de acceso,
                                clusters no supervisados y pacientes sinteticos similares.
                            </p>
                        </div>

                        <div className="filters">
                            <select
                                className="select"
                                value={territorio}
                                onChange={(event) => setTerritorio(event.target.value)}
                            >
                                <option value="todos">Todos los territorios</option>
                                {territorios.map((item) => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>

                            <select
                                className="select"
                                value={ruralidad}
                                onChange={(event) => setRuralidad(event.target.value)}
                            >
                                <option value="todos">Toda ruralidad</option>
                                <option value="rural">Rural</option>
                                <option value="urbano">Urbano</option>
                            </select>

                            <select
                                className="select"
                                value={ruta}
                                onChange={(event) => setRuta(event.target.value)}
                            >
                                <option value="todos">Todas las rutas</option>
                                {rutas.map((item) => (
                                    <option key={item} value={item}>{item.replace(/_/g, " ")}</option>
                                ))}
                            </select>

                            <select
                                className="select"
                                value={cluster}
                                onChange={(event) => setCluster(event.target.value)}
                            >
                                <option value="todos">Todos los clusters</option>
                                {clustersDisponibles.map((item) => (
                                    <option key={item} value={item}>Cluster {item}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <nav className="nav">
                        <button className={`nav-button ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>Dashboard general</button>
                        <button className={`nav-button ${page === "overview" ? "active" : ""}`} onClick={() => setPage("overview")}>Resumen</button>
                        <button className={`nav-button ${page === "equity" ? "active" : ""}`} onClick={() => setPage("equity")}>Equidad</button>
                        <button className={`nav-button ${page === "clusters" ? "active" : ""}`} onClick={() => setPage("clusters")}>Clusters</button>
                        <button className={`nav-button ${page === "comparator" ? "active" : ""}`} onClick={() => setPage("comparator")}>Comparador</button>
                        <button className={`nav-button ${page === "map" ? "active" : ""}`} onClick={() => setPage("map")}>Mapa pacientes</button>
                        <button className={`nav-button ${page === "patient" ? "active" : ""}`} onClick={() => setPage("patient")}>Paciente</button>
                        <button className={`nav-button ${page === "correlations" ? "active" : ""}`} onClick={() => setPage("correlations")}>Correlaciones</button>
                        <button className={`nav-button ${page === "data" ? "active" : ""}`} onClick={() => setPage("data")}>Datos</button>
                    </nav>
                </div>
            </header>

            <main className="container main stack">
                <Disclaimer />

                {loadError ? <div className="error">{loadError}</div> : null}
                {!loadError && patients.length === 0 ? <div className="loading">Cargando datos...</div> : null}

                {patients.length > 0 && filteredPatients.length === 0 ? (
                    <div className="error">Los filtros actuales no devuelven pacientes.</div>
                ) : null}

                {filteredPatients.length > 0 && page === "dashboard" ? (
                    <Dashboard patients={filteredPatients} onSelectPatient={goToPatient} onNavigate={setPage} />
                ) : null}

                {filteredPatients.length > 0 && page === "overview" ? (
                    <Overview patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}

                {filteredPatients.length > 0 && page === "equity" ? (
                    <Equity patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}

                {filteredPatients.length > 0 && page === "clusters" ? (
                    <Clusters patients={filteredPatients} clusterSummary={clusters} onSelectPatient={goToPatient} />
                ) : null}

                {filteredPatients.length > 0 && page === "comparator" ? (
                    <Comparator patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}

                {filteredPatients.length > 0 && page === "map" ? (
                    <PatientMap patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}

                {filteredPatients.length > 0 && page === "patient" ? (
                    <PatientPage
                        patients={filteredPatients}
                        allPatients={patients}
                        selectedPatientId={selectedPatientId}
                        onSelectPatient={setSelectedPatientId}
                    />
                ) : null}

                {filteredPatients.length > 0 && page === "correlations" ? (
                    <Correlations correlations={correlations} />
                ) : null}

                {filteredPatients.length > 0 && page === "data" ? (
                    <DataPage patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}
            </main>
        </div>
    );
}
