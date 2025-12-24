alert("JS cargado");

let recetaEditandoId = null;
let recetas = JSON.parse(localStorage.getItem("recetas")) || [];

const titulo = document.getElementById("titulo");
const ingredientes = document.getElementById("ingredientes");
const preparacion = document.getElementById("preparacion");
const buscador = document.getElementById("buscador");
const consideraciones = document.getElementById("consideraciones");

document.getElementById("ordenar").onclick = () => {
    recetas.sort((a, b) =>
        a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" })
    );

    localStorage.setItem("recetas", JSON.stringify(recetas));
    render();
};

document.getElementById("nueva").onclick = () => {
    recetaEditandoId = null;
    titulo.value = "";
    ingredientes.value = "";
    preparacion.value = "";
    consideraciones.value = "";
    console.log("Nueva receta clickeada");
    document.getElementById("formulario").style.display="block";
};


document.getElementById("respaldar").onclick = () => {
    if (recetas.length === 0) {
        alert("No hay recetas para respaldar");
        return;
    }

    const confirmar = confirm(
        "Este boton sirve para respaldar el recetario y usarlo en otro celular.\n\n¿Deseas continuar?"
    );

    if (!confirmar) return;

    const datos = JSON.stringify(recetas, null, 2);
    const blob = new Blob([datos], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "recetario_respaldo.json";
    enlace.click();

    URL.revokeObjectURL(url);
};
document.getElementById("importar").onclick = () => {
    document.getElementById("archivoImportar").click();
};

document.getElementById("archivoImportar").onchange = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const confirmar = confirm(
        "Importar un respaldo eliminará las recetas actuales.\n\n¿Deseas continuar?"
    );

    if (!confirmar) {
        e.target.value = "";
        return;
    }

    const lector = new FileReader();

    lector.onload = () => {
        try {
            const datos = JSON.parse(lector.result);

            if (!Array.isArray(datos)) {
                throw new Error("Formato inválido");
            }

            recetas = datos;
            localStorage.setItem("recetas", JSON.stringify(recetas));
            render();

            alert("Recetario restaurado correctamente ?");
        } catch (error) {
            alert("El archivo no es un respaldo válido ??");
        }

        e.target.value = "";
    };

    lector.readAsText(archivo);
};


document.getElementById("guardar").onclick = () => {

    if (recetaEditandoId) {
        // EDITAR
        const receta = recetas.find(r => r.id === recetaEditandoId);

        receta.titulo = titulo.value;
        receta.ingredientes = ingredientes.value;
        receta.preparacion = preparacion.value;
        receta.consideraciones = consideraciones.value;

        recetaEditandoId = null;
    } else {
        // NUEVA
        const receta = {
            id: Date.now(),
            titulo: titulo.value,
            ingredientes: ingredientes.value,
            preparacion: preparacion.value,
            consideraciones: consideraciones.value
        };
        recetas.push(receta);
    }

    localStorage.setItem("recetas", JSON.stringify(recetas));

    titulo.value = "";
    ingredientes.value = "";
    preparacion.value = "";
    consideraciones.value = "";

    document.getElementById("formulario").style.display="none";
    render();
};


function render(lista = recetas) {
    const contenedor = document.getElementById("lista");
    contenedor.innerHTML = "";

    lista.forEach(r => {
        const div = document.createElement("div");
        div.innerHTML = `
    <h3>${r.titulo}</h3>

    <strong>Ingredientes:</strong>
    <pre>${r.ingredientes}</pre>

    <strong>Preparacion:</strong>
    <p>${r.preparacion}</p>

    ${r.consideraciones ? `
        <strong>Consideraciones:</strong>
        <p>${r.consideraciones}</p>
    ` : ""}
    <button onclick="copiarReceta(${r.id})">Copiar receta</button>
    <button onclick="editar(${r.id})">Editar</button>
    <button onclick="borrar(${r.id})">Eliminar</button>
`;

        contenedor.appendChild(div);
    });
}


function borrar(id) {
    if (!confirm("¿Seguro que deseas eliminar esta receta?")) return;
    recetas = recetas.filter(r => r.id !== id);
    localStorage.setItem("recetas", JSON.stringify(recetas));
    render();
}

function copiarReceta(id) {
    const receta = recetas.find(r => r.id === id);

    if (!receta) return;

    let texto = ` ${receta.titulo}\n\n`;
    texto += `Ingredientes:\n${receta.ingredientes}\n\n`;
    texto += `Preparacion:\n${receta.preparacion}\n\n`;

    if (receta.consideraciones) {
        texto += `Consideraciones:\n${receta.consideraciones}\n\n`;
    }

    navigator.clipboard.writeText(texto)
        .then(() => {
            alert("Receta copiada ?\nAhora puedes pegarla donde quieras");
        })
        .catch(() => {
            alert("No se pudo copiar la receta ");
        });
}


buscador.oninput = () => {
    const texto = buscador.value.toLowerCase();
    const filtradas = recetas.filter(r =>
        r.titulo.toLowerCase().includes(texto) ||
        r.ingredientes.toLowerCase().includes(texto)
    );
    render(filtradas);
};
render();
function editar(id) {
    const receta = recetas.find(r => r.id === id);
    if (!receta) return;

    titulo.value = receta.titulo;
    ingredientes.value = receta.ingredientes;
    preparacion.value = receta.preparacion;
    consideraciones.value = receta.consideraciones || "";

    recetaEditandoId = id;
    document.getElementById("formulario").style.display="block";
}

document.getElementById("exportar").onclick = () => {
    if (recetas.length === 0) {
        alert("No hay recetas para exportar");
        return;
    }

    let texto = "?? RECETARIO FAMILIAR\n";
    texto += "====================\n\n";

    recetas.forEach((r, index) => {
        texto += `${index + 1}. ${r.titulo}\n`;
        texto += "--------------------\n";
        texto += "Ingredientes:\n";
        texto += `${r.ingredientes}\n\n`;

        texto += "Preparacion:\n";
        texto += `${r.preparacion}\n\n`;

        if (r.consideraciones) {
            texto += "Consideraciones:\n";
            texto += `${r.consideraciones}\n\n`;
        }

        texto += "====================\n\n";
    });

    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "recetario.txt";
    enlace.click();

    URL.revokeObjectURL(url);
};
