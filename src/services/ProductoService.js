import api from './api';

function imagenPorKilos(kilos) {
    if (Number(kilos) === 5) {
        return '/img/gas5kg.png';
    }
    if (Number(kilos) === 15) {
        return '/img/gas15kg.png';
    }
    return '/img/gas11kg.png';
}

function tipoPorKilos(kilos) {
    if (Number(kilos) === 5) {
        return 'Departamento';
    }
    if (Number(kilos) === 15) {
        return 'Negocio';
    }
    if (Number(kilos) === 11) {
        return 'Casa';
    }
    return 'General';
}

class ProductoService {
    mapFromBackend(producto) {
        if (!producto) {
            return null;
        }

        const kilos = producto.tipoKg ?? producto.kilos ?? 0;
        const tipo = producto.tipoUso || producto.tipo || tipoPorKilos(kilos);

        return {
            codigo: String(producto.id ?? producto.codigo ?? ''),
            nombre: producto.nombre ?? '',
            resumen: producto.resumen ?? producto.descripcion ?? '',
            descripcion: producto.descripcion ?? '',
            precio: Number(producto.precio ?? 0),
            imagen: producto.imagen || imagenPorKilos(kilos),
            extra: producto.extra ?? `Peso: ${kilos} kg. Uso: ${tipo}. Despacho a domicilio en Chillán.`,
            kilos: Number(kilos),
            tipo,
            stock: Number(producto.stock ?? 0)
        };
    }

    mapToBackend(producto) {
        const kilos = Number(producto.kilos ?? producto.tipoKg ?? 0);
        return {
            nombre: producto.nombre,
            tipoKg: kilos,
            descripcion: producto.descripcion,
            precio: Number(producto.precio ?? 0),
            stock: Number(producto.stock ?? 0),
            imagen: producto.imagen || imagenPorKilos(kilos),
            tipoUso: producto.tipo || producto.tipoUso || tipoPorKilos(kilos)
        };
    }

    async listar() {
        const res = await api.get('/v1/productos');
        if (res.data && res.data._embedded) {
            const lista = Object.values(res.data._embedded)[0] || [];
            return lista.map(producto => this.mapFromBackend(producto));
        }
        return (res.data || []).map(producto => this.mapFromBackend(producto));
    }

    async obtenerPorId(codigo) {
        const res = await api.get(`/v1/productos/${codigo}`);
        return this.mapFromBackend(res.data);
    }

    async crear(producto) {
        const res = await api.post('/v1/productos', this.mapToBackend(producto));
        return this.mapFromBackend(res.data);
    }

    async actualizar(codigo, producto) {
        const res = await api.put(`/v1/productos/${codigo}`, this.mapToBackend(producto));
        return this.mapFromBackend(res.data);
    }

    eliminar(codigo) {
        return api.delete(`/v1/productos/${codigo}`);
    }
}

export default new ProductoService();