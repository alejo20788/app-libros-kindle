// App.jsx completo con funcionalidad "Leído" y "Eliminar"
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookPlus, CheckCircle, AlertTriangle, Book, Library, Trash2, Check } from 'lucide-react';

function App() {
  const [libro, setLibro] = useState({ titulo: '', autor: '', isbn: '', categoria: '' });
  const [listaLibros, setListaLibros] = useState([]);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  const obtenerLibros = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/libros');
      setListaLibros(res.data);
    } catch (err) {
      console.error("Error cargando libros", err);
    }
  };

  // FUNCIÓN PARA ACTUALIZAR (PUT)
  const toggleLeido = async (id) => {
    try {
      await axios.put(`http://127.0.0.1:5000/libros/${id}`);
      obtenerLibros(); // Refrescamos para ver el cambio
    } catch (err) {
      console.error("Error al actualizar", err);
    }
  };

  const eliminarLibro = async (id) => {
    if (window.confirm("¿Eliminar este libro?")) {
      try {
        await axios.delete(`http://127.0.0.1:5000/libros/${id}`);
        obtenerLibros();
      } catch (err) {
        console.error("Error al eliminar", err);
      }
    }
  };

  useEffect(() => { obtenerLibros(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:5000/libros', libro);
      setLibro({ titulo: '', autor: '', isbn: '', categoria: '' });
      obtenerLibros();
      setMensaje({ texto: "¡Libro agregado!", tipo: 'exito' });
    } catch (err) {
      if (err.response?.status === 409) setMensaje({ texto: "El libro ya existe", tipo: 'error' });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}><Book size={32} /> Kindle Admin</h1>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input style={styles.input} placeholder="Título" value={libro.titulo} onChange={e => setLibro({...libro, titulo: e.target.value})} required />
          <input style={styles.input} placeholder="Autor" value={libro.autor} onChange={e => setLibro({...libro, autor: e.target.value})} required />
          <button type="submit" style={styles.button}><BookPlus size={20} /> Registrar</button>
        </form>

        <h2 style={{...styles.title, marginTop: '30px'}}><Library size={24} /> Mi Colección</h2>
        <div style={styles.listaContainer}>
          {listaLibros.map((item) => (
            <div key={item.id} style={{
              ...styles.itemLibro, 
              backgroundColor: item.leido ? '#f9fafb' : 'white',
              opacity: item.leido ? 0.7 : 1
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button 
                  onClick={() => toggleLeido(item.id)}
                  style={{...styles.checkBtn, color: item.leido ? '#10b981' : '#d1d5db'}}
                >
                  <CheckCircle size={20} />
                </button>
                <div>
                  <strong style={{ 
                    textDecoration: item.leido ? 'line-through' : 'none',
                    color: item.leido ? '#9ca3af' : '#1f2937'
                  }}>{item.titulo}</strong>
                  <p style={{fontSize: '12px', color: '#6b7280', margin: 0}}>{item.autor}</p>
                </div>
              </div>
              <button onClick={() => eliminarLibro(item.id)} style={styles.deleteBtn}>
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '40px', display: 'flex', justifyContent: 'center', backgroundColor: '#f3f4f6', minHeight: '100vh' },
  card: { backgroundColor: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '500px' },
  title: { display: 'flex', alignItems: 'center', gap: '10px', color: '#333' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '10px', borderRadius: '5px', border: '1px solid #ddd' },
  button: { padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' },
  listaContainer: { marginTop: '10px' },
  itemLibro: { padding: '12px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '8px', marginBottom: '5px' },
  checkBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  deleteBtn: { background: 'none', color: '#ef4444', border: 'none', cursor: 'pointer' }
};

export default App;