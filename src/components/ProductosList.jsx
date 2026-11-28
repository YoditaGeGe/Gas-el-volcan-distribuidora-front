import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductoService from '../services/ProductoService';

export default function ProductosList() {
    const [productos, setProductos] = useState([]);

    useEffect(() => {
        cargarProductos();
    }, []);

    const cargarProductos = () => {
        ProductoService.listar()
            .then(datos => setProductos(datos))
            .catch(err => console.error('Error cargando cilindros de gas:', err));
    };

    const eliminarProducto = (codigo) => {
        ProductoService.eliminar(codigo)
            .then(() => cargarProductos())
            .catch(err => console.error('Error eliminando cilindro:', err));
    };

    return (
        <div className="container mt-4">
            <h2>Inventario de Cilindros - Gas El Volcán</h2>
            <Link to="/productos-admin/nuevo" className="btn btn-primary mb-3">
                + Agregar Nuevo Cilindro
            </Link>
            <table className="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Kilos</th>
                        <th>Tipo</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {productos.map(prod => (
                        <tr key={prod.codigo}>
                            <td>{prod.codigo}</td>
                            <td>{prod.nombre}</td>
                            <td>{prod.kilos} kg</td>
                            <td>{prod.tipo}</td>
                            <td>${prod.precio}</td>
                            <td>{prod.stock} un.</td>
                            <td>
                                <Link 
                                    to={`/productos-admin/editar/${prod.codigo}`} 
                                    className="btn btn-warning btn-sm me-2"
                                >
                                    Editar
                                </Link>
                                <button 
                                    onClick={() => eliminarProducto(prod.codigo)} 
                                    className="btn btn-danger btn-sm"
                                >
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}