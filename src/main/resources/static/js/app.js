document.addEventListener('click', function (event) {
    var sidebarButton = event.target.closest('#sidebar-toggle');
    if (sidebarButton) {
        var aside = sidebarButton.closest('aside');
        if (aside) {
            console.log('sidebar toggle clicked');
            var collapsed = aside.classList.toggle('sidebar-collapsed');
            aside.style.width = collapsed ? '5rem' : '';
            aside.querySelectorAll('.sidebar-text').forEach(function (element) {
                element.classList.toggle('hidden', collapsed);
            });
            var logo = aside.querySelector('#sidebar-logo');
            if (logo) {
                logo.classList.toggle('hidden', collapsed);
            }
            var header = aside.querySelector('#sidebar-header');
            if (header) {
                header.classList.toggle('justify-between', !collapsed);
                header.classList.toggle('justify-center', collapsed);
            }
        }
        return;
    }

    var openButton = event.target.closest('#openModalBtn');
    if (openButton) {
        var modal = document.getElementById('addCustomerModal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
        return;
    }

    var closeButton = event.target.closest('#closeModalBtn, #cancelModalBtn');
    if (closeButton) {
        var modalToClose = document.getElementById('addCustomerModal');
        if (modalToClose) {
            modalToClose.classList.remove('flex');
            modalToClose.classList.add('hidden');
        }
        return;
    }

    var modalBackdrop = event.target;
    if (modalBackdrop && modalBackdrop.id === 'addCustomerModal') {
        modalBackdrop.classList.remove('flex');
        modalBackdrop.classList.add('hidden');
    }
});

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('tbody tr[data-order-id]').forEach(function (row) {
        row.addEventListener('click', function () {
            var id = this.dataset.orderId;
            var name = this.dataset.customerName;
            var email = this.dataset.customerEmail;
            var avatar = this.dataset.customerAvatar;
            var status = this.dataset.status;
            var total = this.dataset.total;
            var date = this.dataset.date;

            var orderNumber = document.getElementById('detail-order-number');
            if (orderNumber) orderNumber.textContent = 'Order #' + id;

            var dateElement = document.getElementById('detail-date');
            if (dateElement) dateElement.textContent = date;

            var statusElement = document.getElementById('detail-status');
            if (statusElement) {
                statusElement.textContent = status;
                var statusColors = status === 'Paid'
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                    : (status === 'Delivered' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-amber-50 text-amber-600 border-amber-200');
                statusElement.className = 'px-2.5 py-1 rounded-full text-xs font-semibold border inline-block ' + statusColors;
            }

            var avatarElement = document.getElementById('detail-avatar');
            if (avatarElement && avatar) avatarElement.src = avatar;

            var nameElement = document.getElementById('detail-customer-name');
            if (nameElement) nameElement.textContent = name;

            var emailElement = document.getElementById('detail-customer-email');
            if (emailElement) emailElement.textContent = email;

            document.querySelectorAll('.detail-total').forEach(function (element) {
                element.textContent = '$' + total;
            });
        });
    });
});
