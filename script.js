// Services data with default values
let servicesData = {
    'reparo': { name: 'Reparo', fora: 2500, dentro: 1500, readonly: true },
    'kit-avancado': { name: 'Kit Avançado', fora: 3500, dentro: 2500, readonly: true },
    'kit-basico': { name: 'Kit Básico', fora: 2000, dentro: 1000, readonly: true },
    'turbo': { name: 'Turbo', fora: null, dentro: 80000, readonly: true },
    'chave-inglesa': { name: 'Chave Inglesa', fora: 800, dentro: 600, readonly: true },
    'pneu': { name: 'Pneu', fora: 500, dentro: 200, readonly: true },
    'guincho': { name: 'Valor do Guincho', fora: 1000, dentro: null, readonly: true }
};

// DOM elements
const currentDateElement = document.getElementById('current-date');
const servicesTableBody = document.getElementById('services-table-body');
const servicesCheckboxes = document.getElementById('services-checkboxes');
const locationSelect = document.getElementById('location-select');
const extraServicesInput = document.getElementById('extra-services');
const taxSelect = document.getElementById('tax-select');
const discountInput = document.getElementById('discount-input');
const guinchoCheckbox = document.getElementById('guincho-checkbox');
const guinchoQuantity = document.getElementById('guincho-quantity');
const calculateBtn = document.getElementById('calculate-btn');
const clearBtn = document.getElementById('clear-btn');
const resultDisplay = document.getElementById('result-display');
const resultValue = document.getElementById('result-value');
const servicesCount = document.getElementById('services-count');
const summaryBtn = document.getElementById('summary-btn');
const summaryModal = document.getElementById('summary-modal');
const summaryDetails = document.getElementById('summary-details');
const closeModal = document.getElementById('close-modal');
const closeSummary = document.getElementById('close-summary');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const clientIdInput = document.getElementById('client-id-input');
const mechanicNameInput = document.getElementById('mechanic-name-input');
const closeCheckoutModalBtn = document.getElementById('close-checkout-modal');
const orderCodeDisplay = document.getElementById('order-code-display');
const orderDetailsDisplay = document.getElementById('order-details-display');
const servicesSection = document.getElementById('services-section');
const calculatorSection = document.querySelector('.calculator-section');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setCurrentDate();
    populateServicesTable();
    populateServicesCheckboxes();
    setupEventListeners();
}

function setCurrentDate() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    currentDateElement.textContent = now.toLocaleDateString('pt-BR', options);
}

function populateServicesTable() {
    servicesTableBody.innerHTML = '';
    
    Object.keys(servicesData).forEach(serviceKey => {
        const service = servicesData[serviceKey];
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td class="service-name">${service.name}</td>
            <td>
                ${service.fora !== null ? 
                    `<input type="number" class="price-input" data-service="${serviceKey}" data-location="fora" value="${service.fora}" min="0" readonly>` : 
                    '<span style="color: #666;">N/A</span>'
                }
            </td>
            <td>
                ${service.dentro !== null ? 
                    `<input type="number" class="price-input" data-service="${serviceKey}" data-location="dentro" value="${service.dentro}" min="0" readonly>` : 
                    '<span style="color: #666;">N/A</span>'
                }
            </td>
        `;
        
        servicesTableBody.appendChild(row);
    });
}

function populateServicesCheckboxes() {
    servicesCheckboxes.innerHTML = '';
    
    Object.keys(servicesData).forEach(serviceKey => {
        // Skip guincho as it will have its own section
        if (serviceKey === 'guincho') return;
        
        const service = servicesData[serviceKey];
        
        const serviceItem = document.createElement('div');
        serviceItem.className = 'service-checkbox-item';
        
        serviceItem.innerHTML = `
            <div class="service-checkbox-left">
                <label class="service-checkbox-label">
                    <input type="checkbox" data-service="${serviceKey}">
                    <span class="service-checkmark"></span>
                    ${service.name}
                </label>
            </div>
            <input type="number" class="service-quantity-input" data-service="${serviceKey}" min="1" ${serviceKey === 'guincho' ? 'max="1"' : ''} value="1" disabled>
        `;
        
        servicesCheckboxes.appendChild(serviceItem);
    });
    
    // Add event listeners for checkboxes and quantity inputs
    servicesCheckboxes.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const serviceKey = this.dataset.service;
            const quantityInput = servicesCheckboxes.querySelector(`input[type="number"][data-service="${serviceKey}"]`);
            quantityInput.disabled = !this.checked;
            autoCalculate();
        });
    });
    
    servicesCheckboxes.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('change', autoCalculate);
    });
    
    // Setup guincho event listeners
    if (guinchoCheckbox && guinchoQuantity) {
        guinchoCheckbox.addEventListener('change', function() {
            guinchoQuantity.disabled = !this.checked;
            autoCalculate();
        });
        
        guinchoQuantity.addEventListener('change', autoCalculate);
    }
}

function setupEventListeners() {
    calculateBtn.addEventListener('click', calculateTotal);
    clearBtn.addEventListener('click', clearCalculation);
    summaryBtn.addEventListener('click', showSummary);
    closeModal.addEventListener('click', closeSummaryModal);
    closeSummary.addEventListener('click', closeSummaryModal);
    checkoutBtn.addEventListener('click', showCheckout);
    closeCheckoutModalBtn.addEventListener('click', closeCheckoutModal);
    
    // Close modal when clicking outside
    summaryModal.addEventListener('click', function(e) {
        if (e.target === summaryModal) {
            closeSummaryModal();
        }
    });
    
    checkoutModal.addEventListener('click', function(e) {
        if (e.target === checkoutModal) {
            closeCheckoutModal();
        }
    });
    
    // Location selection event listeners
    document.querySelectorAll('input[name="location"]').forEach(radio => {
        radio.addEventListener('change', autoCalculate);
    });
    
    // Auto-calculate on input change
    [extraServicesInput, discountInput].forEach(element => {
        element.addEventListener('change', autoCalculate);
    });
}

function autoCalculate() {
    const selectedCheckboxes = servicesCheckboxes.querySelectorAll('input[type="checkbox"]:checked');
    if (selectedCheckboxes.length > 0 || parseFloat(extraServicesInput.value) > 0) {
        calculateTotal();
    }
}

function calculateTotal() {
    const selectedCheckboxes = servicesCheckboxes.querySelectorAll('input[type="checkbox"]:checked');
    const locationRadio = document.querySelector('input[name="location"]:checked');
    const location = locationRadio ? locationRadio.value : 'fora';
    const extraServices = parseFloat(extraServicesInput.value) || 0;
    const taxRate = parseFloat(taxSelect.value) || 0;
    const discount = parseFloat(discountInput.value) || 0;
    const isGuinchoSelected = guinchoCheckbox && guinchoCheckbox.checked;
    const guinchoQty = guinchoQuantity ? parseInt(guinchoQuantity.value) || 1 : 1;
    
    if (selectedCheckboxes.length === 0 && extraServices === 0 && !isGuinchoSelected) {
        showError('Por favor, selecione pelo menos um serviço ou adicione um valor extra.');
        return;
    }
    
    let total = 0;
    let servicesDetails = [];
    let unavailableServices = [];
    let totalQuantity = 0;
    
    // Calculate selected services
    selectedCheckboxes.forEach(checkbox => {
        const serviceKey = checkbox.dataset.service;
        const service = servicesData[serviceKey];
        const quantityInput = servicesCheckboxes.querySelector(`input[type="number"][data-service="${serviceKey}"]`);
        const quantity = parseInt(quantityInput.value) || 1;
        const unitPrice = service[location];
        
        if (quantity <= 0) {
            showError(`Por favor, informe uma quantidade válida para ${service.name}.`);
            return;
        }
        
        if (unitPrice === null || unitPrice === undefined) {
            unavailableServices.push(service.name);
        } else {
            const serviceTotal = unitPrice * quantity;
            total += serviceTotal;
            totalQuantity += quantity;
            servicesDetails.push({
                name: service.name,
                unitPrice: unitPrice,
                quantity: quantity,
                total: serviceTotal
            });
        }
    });
    
    // Add guincho if selected
    if (isGuinchoSelected) {
        const guinchoService = servicesData['guincho'];
        const unitPrice = guinchoService[location];
        
        if (unitPrice === null || unitPrice === undefined) {
            unavailableServices.push(guinchoService.name);
        } else {
            const serviceTotal = unitPrice * guinchoQty;
            total += serviceTotal;
            totalQuantity += guinchoQty;
            servicesDetails.push({
                name: guinchoService.name,
                unitPrice: unitPrice,
                quantity: guinchoQty,
                total: serviceTotal
            });
        }
    }
    
    // Add extra services
    if (extraServices > 0) {
        let extraTotal = extraServices;
        // Apply tax only to extra services (trocas de peças)
        if (taxRate > 0) {
            extraTotal += (extraServices * taxRate / 100);
        }
        total += extraTotal;
        servicesDetails.push({
            name: taxRate > 0 ? `Trocas de Peças (+ ${taxRate}% taxa)` : 'Trocas de Peças',
            unitPrice: taxRate > 0 ? extraServices + (extraServices * taxRate / 100) : extraServices,
            quantity: 1,
            total: extraTotal
        });
    }
    
    if (unavailableServices.length > 0) {
        showError(`Os seguintes serviços não estão disponíveis no local selecionado: ${unavailableServices.join(', ')}`);
        return;
    }
    
    if (total === 0) {
        showError('Nenhum serviço válido foi selecionado.');
        return;
    }
    
    const baseTotal = total;
    
    // Apply discount
    if (discount > 0) {
        total -= (total * discount / 100);
    }
    
    // Display result
    resultValue.textContent = `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    // Display services count
    const totalServices = servicesDetails.length;
    const totalItems = selectedCheckboxes.length + (extraServices > 0 ? 1 : 0);
    servicesCount.textContent = `${totalServices} serviço${totalServices !== 1 ? 's' : ''} selecionado${totalServices !== 1 ? 's' : ''}`;
    
    resultDisplay.classList.remove('hidden');
    
    // Store calculation data for summary
    resultDisplay.dataset.calculationData = JSON.stringify({
        services: servicesDetails,
        location: location === 'fora' ? 'Fora da Oficina' : 'Dentro da Oficina',
        baseTotal: baseTotal,
        extraServices: extraServices,
        taxRate: taxRate,
        discount: discount,
        total: total
    });
    
    // Add success animation
    resultDisplay.style.animation = 'none';
    resultDisplay.offsetHeight; // Trigger reflow
    resultDisplay.style.animation = 'glow 2s ease-in-out infinite alternate';
}

function showError(message) {
    resultDisplay.classList.remove('hidden');
    resultValue.textContent = message;
    resultValue.style.color = '#ff4757';
    resultDisplay.style.borderColor = '#ff4757';
    resultDisplay.style.background = 'rgba(255, 71, 87, 0.1)';
    
    // Reset after 3 seconds
    setTimeout(() => {
        resultValue.style.color = '#ffffff';
        resultDisplay.style.borderColor = '#00ff41';
        resultDisplay.style.background = 'rgba(0, 255, 65, 0.1)';
    }, 3000);
}

function clearCalculation() {
    // Clear all selections
    servicesCheckboxes.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    servicesCheckboxes.querySelectorAll('input[type="number"]').forEach(input => {
        input.value = '1';
        input.disabled = true;
    });
    
    // Clear guincho selection
    if (guinchoCheckbox) {
        guinchoCheckbox.checked = false;
    }
    if (guinchoQuantity) {
        guinchoQuantity.value = '1';
        guinchoQuantity.disabled = true;
    }
    
    // Reset location to "Fora da Oficina"
    const foraRadio = document.querySelector('input[name="location"][value="fora"]');
    if (foraRadio) {
        foraRadio.checked = true;
    }
    
    extraServicesInput.value = '0';
    taxSelect.value = '0';
    discountInput.value = '0';
    resultDisplay.classList.add('hidden');
    
    // Reset result display styles
    resultValue.style.color = '#ffffff';
    resultDisplay.style.borderColor = '#00ff41';
    resultDisplay.style.background = 'rgba(0, 255, 65, 0.1)';
}

function showSummary() {
    const calculationData = JSON.parse(resultDisplay.dataset.calculationData || '{}');
    
    if (!calculationData.services || calculationData.services.length === 0) {
        showError('Nenhum cálculo encontrado para exibir resumo.');
        return;
    }
    
    const baseTotal = calculationData.baseTotal;
    const discountAmount = calculationData.discount > 0 ? (baseTotal * calculationData.discount / 100) : 0;
    
    let servicesHtml = '';
    calculationData.services.forEach(service => {
        servicesHtml += `
            <div class="summary-item">
                <span class="summary-label">${service.name}:</span>
                <span class="summary-value">${service.quantity}x R$ ${service.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} = R$ ${service.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
        `;
    });
    
    summaryDetails.innerHTML = `
        <div class="summary-section">
            <h4 style="color: #00ff41; margin-bottom: 15px; font-size: 1.2rem;">SERVIÇOS SELECIONADOS:</h4>
            ${servicesHtml}
        </div>
        <div class="summary-item">
            <span class="summary-label">Local:</span>
            <span class="summary-value">${calculationData.location}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Subtotal:</span>
            <span class="summary-value">R$ ${baseTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        ${calculationData.discount > 0 ? `
        <div class="summary-item">
            <span class="summary-label">Desconto (${calculationData.discount}%):</span>
            <span class="summary-value">- R$ ${discountAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
        ` : ''}
        <div class="summary-item">
            <span class="summary-label">TOTAL FINAL:</span>
            <span class="summary-value">R$ ${calculationData.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
    `;
    
    summaryModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeSummaryModal() {
    summaryModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function showCheckout() {
    const calculationData = JSON.parse(resultDisplay.dataset.calculationData || '{}');
    
    if (!calculationData.services || calculationData.services.length === 0) {
        showError('Nenhum cálculo encontrado para finalizar compra.');
        return;
    }
    
    // Reset form
    clientIdInput.value = '';
    mechanicNameInput.value = '';
    orderDetailsDisplay.style.display = 'none';
    
    checkoutModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    clientIdInput.focus();
}

function closeCheckoutModal() {
    // Reset form state when closing
    document.querySelector('.checkout-form').style.display = 'block';
    orderDetailsDisplay.style.display = 'none';
    clientIdInput.value = '';
    mechanicNameInput.value = '';
    
    checkoutModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function generateOrderCode() {
    return Math.floor(10000 + Math.random() * 90000).toString();
}

function finalizeOrder() {
    const clientId = clientIdInput.value.trim();
    const mechanicName = mechanicNameInput.value.trim();
    
    if (!clientId || !mechanicName) {
        alert('Por favor, informe o ID do cliente e o nome do mecânico.');
        clientIdInput.focus();
        return;
    }
    
    const calculationData = JSON.parse(resultDisplay.dataset.calculationData || '{}');
    const orderCode = generateOrderCode();
    const currentDate = new Date().toLocaleString('pt-BR');
    
    // Create order summary
    let servicesHtml = '';
    calculationData.services.forEach(service => {
        servicesHtml += `
            <div class="order-item">
                <span>${service.name}</span>
                <span>${service.quantity}x R$ ${service.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span>R$ ${service.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
        `;
    });
    
    const discountAmount = calculationData.discount > 0 ? (calculationData.baseTotal * calculationData.discount / 100) : 0;
    
    orderDetailsDisplay.innerHTML = `
        <div class="success-animation">
            <div class="success-checkmark">
                <div class="check-icon">
                    <span class="icon-line line-tip"></span>
                    <span class="icon-line line-long"></span>
                    <div class="icon-circle"></div>
                    <div class="icon-fix"></div>
                </div>
            </div>
        </div>
        <div class="order-header">
            <h4>PEDIDO FINALIZADO COM SUCESSO!</h4>
            <div class="order-code">Código: <strong>${orderCode}</strong></div>
            <div class="order-info">
                <div>Cliente ID: <strong>${clientId}</strong></div>
                <div>Mecânico: <strong>${mechanicName}</strong></div>
                <div>Data: <strong>${currentDate}</strong></div>
                <div>Local: <strong>${calculationData.location}</strong></div>
            </div>
        </div>
        <div class="order-services">
            <h5>Serviços:</h5>
            ${servicesHtml}
        </div>
        <div class="order-totals">
            <div class="order-item">
                <span>Subtotal:</span>
                <span></span>
                <span>R$ ${calculationData.baseTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            ${calculationData.discount > 0 ? `
            <div class="order-item discount">
                <span>Desconto (${calculationData.discount}%):</span>
                <span></span>
                <span>- R$ ${discountAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            ` : ''}
            <div class="order-item total">
                <span>TOTAL FINAL:</span>
                <span></span>
                <span>R$ ${calculationData.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
        </div>
        <div class="order-actions">
            <button id="download-invoice-btn" class="btn btn-outline">BAIXAR NOTA FISCAL</button>
            <button id="new-order-btn" class="btn btn-success">NOVA COMPRA</button>
        </div>
    `;
    
    // Hide form and show order details
    document.querySelector('.checkout-form').style.display = 'none';
    orderDetailsDisplay.style.display = 'block';
    
    // Add event listeners for new buttons
    document.getElementById('download-invoice-btn').addEventListener('click', () => generateInvoicePDF(orderCode, clientId, mechanicName, currentDate, calculationData));
    document.getElementById('new-order-btn').addEventListener('click', startNewOrder);
    
    // Store order data (you can extend this to save to a database)
    const orderData = {
        code: orderCode,
        clientId: clientId,
        mechanicName: mechanicName,
        date: currentDate,
        location: calculationData.location,
        services: calculationData.services,
        baseTotal: calculationData.baseTotal,
        discount: calculationData.discount,
        total: calculationData.total
    };
    
    console.log('Pedido criado:', orderData);
}

function generateInvoicePDF(orderCode, clientId, mechanicName, currentDate, calculationData) {
    // Import jsPDF dynamically
    import('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').then(() => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Set font
        doc.setFont('helvetica');
        
        // Header
        doc.setFontSize(20);
        doc.setTextColor(255, 71, 87);
        doc.text('NOTA FISCAL DE SERVIÇO', 105, 30, { align: 'center' });
        
        // Company info
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('MECÂNICA GUAIANASES', 105, 45, { align: 'center' });
        doc.setFontSize(12);
        doc.text('GuaianaseRP - SP', 105, 55, { align: 'center' });
        
        // Invoice details
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Nota Fiscal Nº: ${orderCode}`, 20, 80);
        doc.text(`Data de Emissão: ${currentDate}`, 20, 90);
        doc.text(`Cliente ID: ${clientId}`, 20, 100);
        doc.text(`Mecânico: ${mechanicName}`, 20, 110);
        doc.text(`Local do Serviço: ${calculationData.location}`, 20, 120);
        
        // Line separator
        doc.setLineWidth(0.5);
        doc.line(20, 130, 190, 130);
        
        // Services header
        doc.setFontSize(14);
        doc.setTextColor(255, 71, 87);
        doc.text('SERVIÇOS PRESTADOS', 20, 145);
        
        // Services table header
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('DESCRIÇÃO', 20, 160);
        doc.text('QTD', 120, 160);
        doc.text('VALOR UNIT.', 140, 160);
        doc.text('TOTAL', 170, 160);
        
        // Line under header
        doc.line(20, 165, 190, 165);
        
        // Services list
        let yPosition = 175;
        calculationData.services.forEach((service, index) => {
            doc.text(service.name, 20, yPosition);
            doc.text(service.quantity.toString(), 120, yPosition);
            doc.text(`R$ ${service.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 140, yPosition);
            doc.text(`R$ ${service.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 170, yPosition);
            yPosition += 10;
        });
        
        // Totals section
        yPosition += 10;
        doc.line(20, yPosition, 190, yPosition);
        yPosition += 15;
        
        doc.setFontSize(12);
        doc.text(`Subtotal: R$ ${calculationData.baseTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 120, yPosition);
        
        // Show tax percentage and value if applicable
        if (calculationData.taxRate > 0) {
            yPosition += 10;
            const taxAmount = calculationData.extraServices * calculationData.taxRate / 100;
            doc.text(`Taxa (${calculationData.taxRate}%): R$ ${taxAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 120, yPosition);
        }
        
        if (calculationData.discount > 0) {
            yPosition += 10;
            const discountAmount = calculationData.baseTotal * calculationData.discount / 100;
            doc.text(`Desconto (${calculationData.discount}%): -R$ ${discountAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 120, yPosition);
        }
        
        yPosition += 15;
        doc.setFontSize(14);
        doc.setTextColor(255, 71, 87);
        doc.text(`TOTAL GERAL: R$ ${calculationData.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 120, yPosition);
        
        // Footer
        yPosition += 30;
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Esta nota fiscal foi gerada automaticamente pelo sistema.', 105, yPosition, { align: 'center' });
        doc.text('Para dúvidas, entre em contato através do Discord: discord.gg/guaianases', 105, yPosition + 10, { align: 'center' });
        
        // Add timestamp
        const timestamp = new Date().toLocaleString('pt-BR');
        doc.text(`Gerado em: ${timestamp}`, 105, yPosition + 25, { align: 'center' });
        
        // Save the PDF
        doc.save(`Nota_Fiscal_${orderCode}_${clientId}.pdf`);
        
        // Show success message
        showDownloadSuccess();
    }).catch(error => {
        console.error('Erro ao carregar jsPDF:', error);
        alert('Erro ao gerar PDF. Tente novamente.');
    });
}

function showDownloadSuccess() {
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message download-success';
    successMsg.innerHTML = `
        <div class="success-content">
            <span class="success-icon">📄</span>
            <span>Nota fiscal baixada com sucesso!</span>
        </div>
    `;
    document.body.appendChild(successMsg);
    
    setTimeout(() => {
        successMsg.remove();
    }, 3000);
}

function startNewOrder() {
    // Reset all form fields and selections
    clearCalculation();
    
    // Reset checkout modal
    document.querySelector('.checkout-form').style.display = 'block';
    orderDetailsDisplay.style.display = 'none';
    clientIdInput.value = '';
    mechanicNameInput.value = '';
    
    // Close modal
    closeCheckoutModal();
    
    // Show success message briefly
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.innerHTML = `
        <div class="success-content">
            <span class="success-icon">✓</span>
            <span>Pronto para nova compra!</span>
        </div>
    `;
    document.body.appendChild(successMsg);
    
    setTimeout(() => {
        successMsg.remove();
    }, 2000);
}
// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !summaryModal.classList.contains('hidden')) {
        closeSummaryModal();
    }
    
    if (e.key === 'Escape' && !checkoutModal.classList.contains('hidden')) {
        closeCheckoutModal();
    }
    
    if (e.key === 'Enter' && !summaryModal.classList.contains('hidden')) {
        e.preventDefault();
        closeSummaryModal();
    }
    
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        calculateTotal();
    }
});