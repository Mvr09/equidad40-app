const NOMBRES_VARON = ["Carlos", "Antonio", "José", "Manuel", "Francisco", "David", "Pedro", "Javier", "Miguel", "Alejandro", "Luis", "Jorge", "Fernando", "Rafael", "Juan"];
const NOMBRES_MUJER = ["María", "Carmen", "Ana", "Laura", "Isabel", "Pilar", "Marta", "Elena", "Rosa", "Cristina", "Lucía", "Patricia", "Sandra", "Teresa", "Beatriz"];
const APELLIDOS_1 = ["García", "Martínez", "López", "Sánchez", "González", "Rodríguez", "Fernández", "Torres", "Díaz", "Pérez", "Ruiz", "Moreno", "Jiménez", "Álvarez", "Romero"];
const APELLIDOS_2 = ["Herrera", "Navarro", "Castro", "Ortega", "Delgado", "Guerrero", "Ramos", "Vega", "Serrano", "Blanco", "Suárez", "Molina", "Iglesias", "Núñez", "Medina"];

function numericSeed(id: string): number {
    return id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

export function patientName(id: string, sexo: string): string {
    const seed = numericSeed(id);
    const isFemale = sexo.toUpperCase().includes("MUJ");
    const nombres = isFemale ? NOMBRES_MUJER : NOMBRES_VARON;
    const nombre = nombres[seed % nombres.length];
    const apellido1 = APELLIDOS_1[(seed * 3 + 1) % APELLIDOS_1.length];
    const apellido2 = APELLIDOS_2[(seed * 7 + 2) % APELLIDOS_2.length];
    return `${nombre} ${apellido1} ${apellido2}`;
}

export function patientInitials(name: string): string {
    return name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase();
}
