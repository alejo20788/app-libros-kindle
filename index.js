const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// RUTA PARA REGISTRAR LIBROS
// RUTA PARA REGISTRAR LIBROS (Versión corregida)
app.post('/libros', async (req, res) => {
    try {
        let { titulo, autor, isbn, categoria } = req.body;

        //validacion
        if (!titulo || titulo.trim().length === 0) {
            return res.status(400).json({ 
                mensaje: "El título es obligatorio para registrar un libro." 
            });
        }

        // LIMPIEZA: Si el isbn viene vacío o solo con espacios, convertirlo a null
        // Esto evita el error de duplicados por campos vacíos
        const isbnFinal = (isbn && isbn.trim() !== "") ? isbn : null;

        // 1. Verificamos si existe por ISBN (solo si el isbn no es null) o por Título+Autor
        const libroExiste = await pool.query(
            'SELECT * FROM libros WHERE (isbn IS NOT NULL AND isbn = $1) OR (titulo = $2 AND autor = $3)',
            [isbnFinal, titulo, autor]
        );

        if (libroExiste.rows.length > 0) {
            return res.status(409).json({ 
                mensaje: 'Este libro ya está en tu colección.' 
            });
        }

        // 2. Insertamos usando el isbnFinal
        const nuevoLibro = await pool.query(
            'INSERT INTO libros (titulo, autor, isbn, categoria) VALUES ($1, $2, $3, $4) RETURNING *',
            [titulo, autor, isbnFinal, categoria]
        );

        res.status(201).json({
            mensaje: '¡Libro agregado con éxito!',
            libro: nuevoLibro.rows[0]
        });

    } catch (err) {
        console.error("ERROR EN EL SERVIDOR:", err.message);
        res.status(500).send('Error interno: ' + err.message);
    }
});

// RUTA PARA OBTENER TODOS LOS LIBROS
app.get('/libros', async (req, res) => {
    try {
        const todosLosLibros = await pool.query('SELECT * FROM libros ORDER BY id DESC');
        res.json(todosLosLibros.rows); // Esto envía la lista a React
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error al obtener los libros');
    }
});

// RUTA PARA ELIMINAR UN LIBRO
app.delete('/libros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const eliminarLibro = await pool.query('DELETE FROM libros WHERE id = $1', [id]);
        
        if (eliminarLibro.rowCount === 0) {
            return res.status(404).json({ mensaje: "El libro no existe" });
        }

        res.json({ mensaje: "Libro eliminado correctamente" });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error al eliminar el libro');
    }
});

// RUTA PARA ACTUALIZAR ESTADO DE LECTURA
// index.js
app.put('/libros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // El comando NOT leido sirve para que si es true pase a false, y viceversa
        await pool.query('UPDATE libros SET leido = NOT leido WHERE id = $1', [id]);
        res.json({ mensaje: "Estado de lectura actualizado" });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error al actualizar el estado en la base de datos');
    }
});


app.listen(5000, () => {
    console.log("Servidor corriendo en el puerto 5000");
});