import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProductoService from '../services/ProductoService';

export default function ProductoForm() {
    const [nombre, setNombre] = useState('');
    const [kilos, setKilos] = useState('');
    const [tipo, setTipo] = useState('Doméstico');
    const [precio, setPrecio] = useState('');
    const [stock, setStock] = useState('');
    const [descripcion, setDescripcion] = useState('');

    const { codigo } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (codigo) {
            ProductoService.obtenerPorId(codigo).then(data => {
                setNombre(data.nombre);
                setKilos(data.kilos);
                setTipo(data.tipo);
                setPrecio(data.precio);
                setStock(data.stock);
                setDescripcion(data.descripcion || '');
            });
        }
    }, [codigo]);

    const guardar = (e) => {
        e.preventDefault();
        const payload = {
            codigo: codigo ? codigo : String(Date.now()),
            nombre,
            resumen: descripcion,
            descripcion,
            precio: Number(precio),
            imagen: "/img/gas11kg.png",
            extra: `Peso: ${kilos} kg. Uso: ${tipo}. Despacho a domicilio en Chillán.`,
            kilos: Number(kilos),
            tipo,
            stock: Number(stock)
        };

        if (codigo) {
            ProductoService.actualizar(codigo, payload).then(() => navigate('/lista-productos'));
        } else {
            ProductoService.crear(payload).then(() => navigate('/lista-productos'));
        }
    };

    return (
        <div className="container mt-4">
            <h2>{codigo ? 'Editar Cilindro de Gas' : 'Nuevo Cilindro de Gas'}</h2>
            <form onSubmit={guardar}>
                <div className="mb-3">
                    <label>Nombre (ej. Gas 15 kg):</label>
                    <input type="text" className="form-control" value={nombre} onChange={e => setNombre(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label>Kilos:</label>
                    <select className="form-control" value={kilos} onChange={e => setKilos(e.target.value)} required>
                        <option value="">Seleccione peso</option>
                        <option value="5">5 kg</option>
                        <option value="11">11 kg</option>
                        <option value="15">15 kg</option>
                        <option value="45">45 kg</option>
                    </select>
                </div>
                <div className="mb-3">
                    <label>Tipo de uso:</label>
                    <input type="text" className="form-control" value={tipo} onChange={e => setTipo(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label>Precio ($):</label>
                    <input type="number" className="form-control" value={precio} onChange={e => setPrecio(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label>Stock:</label>
                    <input type="number" className="form-control" value={stock} onChange={e => setStock(e.target.value)} required />
                </div>
                <div className="mb-3">
                    <label>Descripción:</label>
                    <textarea className="form-control" value={descripcion} onChange={e => setDescripcion(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-success">Guardar</button>
            </form>
        </div>
    );
}