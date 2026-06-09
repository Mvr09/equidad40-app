import { useEffect, useMemo, useState } from "react";
import { Disclaimer } from "./components/Disclaimer";
import { fetchClusters, fetchCorrelations, fetchDescriptivePatients, fetchKpis, fetchPatients } from "./lib/api";
import { Clusters } from "./pages/Clusters";
import { Correlations } from "./pages/Correlations";
import { DataPage } from "./pages/Data";
import { Equity } from "./pages/Equity";
import { Overview } from "./pages/Overview";
import { PatientPage } from "./pages/Patient";
import type { ClusterSummary, CorrelationPair, KpiMetric, Patient } from "./types";

type Page =
    | "overview"
    | "equity"
    | "clusters"
    | "patient"
    | "correlations"
    | "data";

export default function App() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [clusters, setClusters] = useState<ClusterSummary[]>([]);
    const [correlations, setCorrelations] = useState<CorrelationPair[]>([]);
    const [kpis, setKpis] = useState<KpiMetric[]>([]);
    const [page, setPage] = useState<Page>("overview");
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [territorio, setTerritorio] = useState("todos");
    const [ruralidad, setRuralidad] = useState("todos");
    const [sexo, setSexo] = useState("todos");
    const [centro, setCentro] = useState("todos");
    const [nivelEducativo, setNivelEducativo] = useState("todos");
    const [ruta, setRuta] = useState("todos");
    const [prioridad, setPrioridad] = useState("todos");
    const [vulnerabilidad, setVulnerabilidad] = useState("todos");
    const [minBarreras, setMinBarreras] = useState("0");
    const [cohorte, setCohorte] = useState("todos");
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([fetchPatients(), fetchDescriptivePatients(), fetchClusters(), fetchCorrelations(), fetchKpis()])
            .then(([patientsData, descriptivePatientsData, clustersData, correlationsData, kpisData]) => {
                const enrichedById = new Map(patientsData.map((patient) => [String(patient.paciente_id), patient]));
                const mergedPatients = descriptivePatientsData.map((patient) => {
                    const enriched = enrichedById.get(String(patient.paciente_id));

                    return {
                        ...patient,
                        cluster_perfil: enriched?.cluster_perfil ?? patient.cluster_perfil,
                        cluster_label_descriptivo: enriched?.cluster_label_descriptivo ?? patient.cluster_label_descriptivo,
                        pca_x: enriched?.pca_x ?? patient.pca_x,
                        pca_y: enriched?.pca_y ?? patient.pca_y,
                        pacientes_similares_top5: enriched?.pacientes_similares_top5 ?? patient.pacientes_similares_top5,
                        distancias_similares_top5: enriched?.distancias_similares_top5 ?? patient.distancias_similares_top5,
                        outlier_perfil: enriched?.outlier_perfil ?? patient.outlier_perfil,
                        outlier_score: enriched?.outlier_score ?? patient.outlier_score
                    };
                });

                setPatients(mergedPatients);
                setClusters(clustersData);
                setCorrelations(correlationsData);
                setKpis(kpisData);
            })
            .catch((error: unknown) => {
                setLoadError(error instanceof Error ? error.message : "Error cargando datos");
            });
    }, []);

    const filterOptions = useMemo(() => {
        const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort();

        return {
            territorios: unique(patients.map((p) => p.territorio)),
            sexos: unique(patients.map((p) => p.sexo)),
            centros: unique(patients.map((p) => p.centro)),
            nivelesEducativos: unique(patients.map((p) => p.nivel_educativo)),
            rutas: unique(patients.map((p) => p.ruta_recomendada)),
            prioridades: unique(patients.map((p) => p.prioridad_relativa_mvp)),
            vulnerabilidades: unique(patients.map((p) => p.banda_vulnerabilidad))
        };
    }, [patients]);

    const filteredPatients = useMemo(() => {
        return patients.filter((p) => {
            const okTerritorio = territorio === "todos" || p.territorio === territorio;
            const okRuralidad = ruralidad === "todos" || p.ruralidad === ruralidad;
            const okSexo = sexo === "todos" || p.sexo === sexo;
            const okCentro = centro === "todos" || p.centro === centro;
            const okNivelEducativo = nivelEducativo === "todos" || p.nivel_educativo === nivelEducativo;
            const okRuta = ruta === "todos" || p.ruta_recomendada === ruta;
            const okPrioridad = prioridad === "todos" || p.prioridad_relativa_mvp === prioridad;
            const okVulnerabilidad = vulnerabilidad === "todos" || p.banda_vulnerabilidad === vulnerabilidad;
            const okBarreras = p.n_barreras_acceso >= Number(minBarreras);
            const okCohorte =
                cohorte === "todos" ||
                (cohorte === "top_revision" && p.cohorte_top_revision) ||
                (cohorte === "delta_equidad" && p.delta_equidad > 0) ||
                (cohorte === "cambio_ruta" && p.cohorte_cambio_por_equidad) ||
                (cohorte === "subida_ranking" && p.cohorte_subida_ranking_equidad) ||
                (cohorte === "carga_social" && p.cohorte_carga_social_alta) ||
                (cohorte === "barreras_baja_prioridad" && p.cohorte_barreras_baja_prioridad);

            return okTerritorio && okRuralidad && okSexo && okCentro && okNivelEducativo && okRuta && okPrioridad && okVulnerabilidad && okBarreras && okCohorte;
        });
    }, [patients, territorio, ruralidad, sexo, centro, nivelEducativo, ruta, prioridad, vulnerabilidad, minBarreras, cohorte]);

    const activeFilters = [
        territorio !== "todos" ? territorio : null,
        ruralidad !== "todos" ? ruralidad : null,
        sexo !== "todos" ? sexo : null,
        centro !== "todos" ? centro : null,
        nivelEducativo !== "todos" ? nivelEducativo : null,
        ruta !== "todos" ? ruta.replace(/_/g, " ") : null,
        prioridad !== "todos" ? prioridad.replace(/_/g, " ") : null,
        vulnerabilidad !== "todos" ? vulnerabilidad.replace(/_/g, " ") : null,
        minBarreras !== "0" ? `${minBarreras}+ barreras` : null,
        cohorte !== "todos" ? cohorte.replace(/_/g, " ") : null
    ].filter(Boolean);

    function resetFilters() {
        setTerritorio("todos");
        setRuralidad("todos");
        setSexo("todos");
        setCentro("todos");
        setNivelEducativo("todos");
        setRuta("todos");
        setPrioridad("todos");
        setVulnerabilidad("todos");
        setMinBarreras("0");
        setCohorte("todos");
    }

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
                    </div>

                    <nav className="nav">
                        <button className={`nav-button ${page === "overview" ? "active" : ""}`} onClick={() => setPage("overview")}>Overview</button>
                        <button className={`nav-button ${page === "equity" ? "active" : ""}`} onClick={() => setPage("equity")}>Equidad</button>
                        <button className={`nav-button ${page === "clusters" ? "active" : ""}`} onClick={() => setPage("clusters")}>Clusters</button>
                        <button className={`nav-button ${page === "patient" ? "active" : ""}`} onClick={() => setPage("patient")}>Paciente</button>
                        <button className={`nav-button ${page === "correlations" ? "active" : ""}`} onClick={() => setPage("correlations")}>Correlaciones</button>
                        <button className={`nav-button ${page === "data" ? "active" : ""}`} onClick={() => setPage("data")}>Datos</button>
                    </nav>
                </div>
            </header>

            <main className="container main stack">
                <section className={`filters-dock ${filtersOpen ? "open" : ""}`}>
                    <div className="filters-summary">
                        <div>
                            <div className="filters-title">Filtros de exploracion</div>
                            <p>
                                {filteredPatients.length} de {patients.length || 0} pacientes
                                {activeFilters.length > 0 ? ` | ${activeFilters.length} filtros activos` : " | sin filtros activos"}
                            </p>
                        </div>
                        <div className="filters-actions">
                            <button className="filter-chip-button" type="button" onClick={() => setFiltersOpen((open) => !open)}>
                                {filtersOpen ? "Ocultar filtros" : "Ajustar filtros"}
                            </button>
                            {activeFilters.length > 0 ? (
                                <button className="filter-reset light" type="button" onClick={resetFilters}>
                                    Limpiar
                                </button>
                            ) : null}
                        </div>
                    </div>

                    {activeFilters.length > 0 ? (
                        <div className="active-filter-row">
                            {activeFilters.map((filter) => (
                                <span className="active-filter" key={filter}>{filter}</span>
                            ))}
                        </div>
                    ) : null}

                    <div className="filter-panel">
                        <select className="select" value={territorio} onChange={(event) => setTerritorio(event.target.value)}>
                            <option value="todos">Todos los territorios</option>
                            {filterOptions.territorios.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={ruralidad} onChange={(event) => setRuralidad(event.target.value)}>
                            <option value="todos">Toda ruralidad</option>
                            <option value="rural">Rural</option>
                            <option value="urbano">Urbano</option>
                        </select>

                        <select className="select" value={sexo} onChange={(event) => setSexo(event.target.value)}>
                            <option value="todos">Todos los sexos</option>
                            {filterOptions.sexos.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={centro} onChange={(event) => setCentro(event.target.value)}>
                            <option value="todos">Todos los centros</option>
                            {filterOptions.centros.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={nivelEducativo} onChange={(event) => setNivelEducativo(event.target.value)}>
                            <option value="todos">Todo nivel educativo</option>
                            {filterOptions.nivelesEducativos.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={ruta} onChange={(event) => setRuta(event.target.value)}>
                            <option value="todos">Todas las rutas</option>
                            {filterOptions.rutas.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={prioridad} onChange={(event) => setPrioridad(event.target.value)}>
                            <option value="todos">Toda prioridad</option>
                            {filterOptions.prioridades.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={vulnerabilidad} onChange={(event) => setVulnerabilidad(event.target.value)}>
                            <option value="todos">Toda vulnerabilidad</option>
                            {filterOptions.vulnerabilidades.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>

                        <select className="select" value={minBarreras} onChange={(event) => setMinBarreras(event.target.value)}>
                            <option value="0">Cualquier barrera</option>
                            <option value="1">1+ barreras</option>
                            <option value="2">2+ barreras</option>
                            <option value="3">3+ barreras</option>
                        </select>

                        <select className="select" value={cohorte} onChange={(event) => setCohorte(event.target.value)}>
                            <option value="todos">Todas las cohortes</option>
                            <option value="top_revision">Top revision</option>
                            <option value="delta_equidad">Con delta equidad</option>
                            <option value="cambio_ruta">Cambio de ruta</option>
                            <option value="subida_ranking">Subida ranking</option>
                            <option value="carga_social">Carga social alta</option>
                            <option value="barreras_baja_prioridad">Barreras baja prioridad</option>
                        </select>
                    </div>
                </section>

                <Disclaimer />

                {loadError ? <div className="error">{loadError}</div> : null}
                {!loadError && patients.length === 0 ? <div className="loading">Cargando datos...</div> : null}

                {patients.length > 0 && page === "overview" ? (
                    <Overview patients={filteredPatients} kpis={kpis} totalPatients={patients.length} onSelectPatient={goToPatient} />
                ) : null}

                {patients.length > 0 && page === "equity" ? (
                    <Equity patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}

                {patients.length > 0 && page === "clusters" ? (
                    <Clusters patients={filteredPatients} clusterSummary={clusters} onSelectPatient={goToPatient} />
                ) : null}

                {patients.length > 0 && page === "patient" ? (
                    <PatientPage
                        patients={filteredPatients}
                        allPatients={patients}
                        selectedPatientId={selectedPatientId}
                        onSelectPatient={setSelectedPatientId}
                    />
                ) : null}

                {patients.length > 0 && page === "correlations" ? (
                    <Correlations correlations={correlations} />
                ) : null}

                {patients.length > 0 && page === "data" ? (
                    <DataPage patients={filteredPatients} onSelectPatient={goToPatient} />
                ) : null}
            </main>
        </div>
    );
}
