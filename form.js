document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("formulario");

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const carrito = JSON.parse(localStorage.getItem("cartProducts")) || [];

        if (carrito.length === 0) {
            alert("El carrito está vacío");
            return;
        }

        let mensaje = `*YerbaYa!*

Buenass
Acá te dejo mi pedido:

`;

        let total = 0;

        carrito.forEach(p => {
            const precio = Number(p.precio);
            const cantidad = Number(p.quantity);
            const subtotal = precio * cantidad;

            mensaje += `• 🧉 ${p.title} x${cantidad} → $${subtotal}\n`;
            total += subtotal;
        });

        mensaje += `
👉 🧉🌿 Total a pagar: $${total}

Gracias por hacer tu pedido 🤲🤲
`;

        const url = "https://wa.me/3517594332?text=" + encodeURIComponent(mensaje);
        window.open(url, "_blank");
    });
});
