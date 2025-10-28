import React, { useEffect, useState } from "react";
import "../../styles/index.css";

const Home = () => {
  // Estado para guardar la lista de tareas
  const [lista, setLista] = useState([]);
  // Estado para controlar el input de nueva tarea
  const [nuevaTarea, setNuevaTarea] = useState("");

  // GET: traer las tareas del usuario "alex"
  const obtenerTareas = () => {
    // Pido los datos a la API de 4Geeks (si no existe, lo creo en crearUsuario y vuelvo a pedirlos)
    return fetch("https://playground.4geeks.com/todo/users/alex", {
      method: "GET",
    })
      .then((res) => {
        // Si el usuario no existe (404), lo creo y reintento el GET
        if (!res.ok) {
          console.log("El usuario no existe. Lo creo y reintento el GET...");
          return crearUsuario().then(() =>
            fetch("https://playground.4geeks.com/todo/users/alex", {
              method: "GET",
            })
          );
        }
        // Si existe, sigo con esta misma respuesta
        return res;
      })
      .then((res) => res.json()) // Cambio la respuesta a JSON
      .then((data) => {
        // Guardo las tareas en mi estado
        const tareas = Array.isArray(data?.todos) ? data.todos : [];
        setLista(tareas);
        // Log para ver qué tareas tengo
        console.log("Tareas actuales en la consola:", tareas);
      })
      .catch((err) => {
        console.log("Error GET tareas:", err);
      });
  };

  // POST: creo el usuario "alex" si no existe
  const crearUsuario = () => {
    // Hago POST al endpoint de users con el mismo username
    return fetch("https://playground.4geeks.com/todo/users/alex", {
      method: "POST",
    })
      .then((res) => {
        // Si no se pudo crear, corto aquí con un error
        if (!res.ok) throw new Error("No se pudo crear el usuario");
        return res;
      })
      .then((res) => res.json())
      .then((data) => {
        console.log("Se creó el usuario: alex", data);
        return data;
      })
      .catch((err) => {
        console.log("Error creando usuario:", err);
        throw err;
      });
  };

  // POST: crear una tarea nueva para "alex"
  const crearTarea = (label) => {
    // Envío el objeto con label y is_done=false
    return fetch("https://playground.4geeks.com/todo/todos/alex", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, is_done: false }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo crear la tarea");
        return res;
      })
      .then((res) => res.json())
      .then((data) => {
        // Confirmo en consola qué tarea se creó
        console.log(`Tarea creada: "${data?.label}" (id: ${data?.id})`);
        // Después de crear la tarea, refresco la lista
        return obtenerTareas();
      })
      .catch((err) => {
        console.log("Error creando tarea:", err);
      });
  };

  // DELETE: borrar una tarea por id
  const eliminarTarea = (id) => {
    // Llamo al endpoint con el id de la tarea a borrar
    return fetch(`https://playground.4geeks.com/todo/todos/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo eliminar la tarea");
        return res;
      })
      .then(() => {
        console.log(`Tarea eliminada (id: ${id})`);
        return obtenerTareas();
      })
      .catch((error) => {
        console.log("Error eliminando tarea:", error);
      });
  };

  // Al montar el componente, cargo las tareas inicialmente
  useEffect(() => {
    obtenerTareas();
  }, []); // Sólo se ejecuta una vez

  return (
    <div className="text-center">
      <h1 className="text-center mt-5">ToDoList API</h1>

      <input
        type="text"
        value={nuevaTarea}
        onChange={(e) => setNuevaTarea(e.target.value)}
        onKeyUp={(e) => {
          if (e.key === "Enter" && nuevaTarea.trim().length > 0) {
            crearTarea(nuevaTarea.trim())
              .then(() => {
                setNuevaTarea("");
              })
              .catch(() => {});
          }
        }}
        placeholder="Escribe una tarea y presiona Enter"
      />

      {lista.map((li) => (
        <div key={li.id} className="tarea-row">
          <p className="tarea-label">{li.label}</p>
          <button className="btn-eliminar" onClick={() => eliminarTarea(li.id)}>
            Eliminar
          </button>
        </div>
      ))}
    </div>
  );
};

export default Home;
