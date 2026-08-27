/**
 * AETERNA — Luxury Age Calculator & Personal Record Registry Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Animated Cyber Background Canvas (Pinterest Cyber Tech Grid)
    initCyberBackground();

    // API Configuration
    const API_BASE_URL = window.location.protocol.startsWith('http')
        ? `${window.location.origin}/api/records`
        : 'http://localhost:8080/api/records';

    // DOM Element Handles
    const ageForm = document.getElementById('ageForm');
    const inputFullName = document.getElementById('fullName');
    const inputDob = document.getElementById('dob');
    const nameError = document.getElementById('nameError');
    const dobError = document.getElementById('dobError');
    const formGlobalError = document.getElementById('formGlobalError');
    const globalErrorMessage = document.getElementById('globalErrorMessage');

    const btnSubmit = document.getElementById('btnSubmit');
    const btnSpinner = document.getElementById('btnSpinner');
    const btnIcon = document.getElementById('btnIcon');
    const btnText = document.getElementById('btnText');
    const btnReset = document.getElementById('btnReset');

    const resultName = document.getElementById('resultName');
    const resultDobFormatted = document.getElementById('resultDobFormatted');
    const resultAgeDisplay = document.getElementById('resultAgeDisplay');
    const statYears = document.getElementById('statYears');
    const statMonths = document.getElementById('statMonths');
    const statDays = document.getElementById('statDays');
    const userAvatar = document.getElementById('userAvatar');

    const recordsTbody = document.getElementById('recordsTbody');
    const emptyState = document.getElementById('emptyState');
    const recordsCounter = document.getElementById('recordsCounter');

    const deleteModal = document.getElementById('deleteModal');
    const deleteTargetName = document.getElementById('deleteTargetName');
    const btnCancelDelete = document.getElementById('btnCancelDelete');
    const btnConfirmDelete = document.getElementById('btnConfirmDelete');
    const deleteSpinner = document.getElementById('deleteSpinner');

    // State Variables
    let recordsList = [];
    let pendingDeleteId = null;

    // Set Max Date for Datepicker to Today
    const todayISO = new Date().toISOString().split('T')[0];
    inputDob.setAttribute('max', todayISO);

    // Initial Database Fetch
    fetchRecords();

    // Event Listeners
    ageForm.addEventListener('submit', handleFormSubmit);
    btnReset.addEventListener('click', resetForm);
    inputFullName.addEventListener('input', () => clearFieldError(inputFullName, nameError));
    inputDob.addEventListener('change', () => clearFieldError(inputDob, dobError));

    btnCancelDelete.addEventListener('click', closeDeleteModal);
    btnConfirmDelete.addEventListener('click', executeDeleteRecord);

    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    /**
     * Helper: Calculate Precision Age Client-Side (Fallback)
     */
    function calculateAgeJS(dobString) {
        const dobParts = dobString.split('-').map(Number);
        const birthDate = new Date(dobParts[0], dobParts[1] - 1, dobParts[2]);
        const today = new Date();

        let years = today.getFullYear() - birthDate.getFullYear();
        let months = today.getMonth() - birthDate.getMonth();
        let days = today.getDate() - birthDate.getDate();

        if (days < 0) {
            months--;
            const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        return `${years} Years, ${months} Months, ${days} Days`;
    }

    /**
     * Fetch All Records from Backend or Local Storage
     */
    async function fetchRecords() {
        hideGlobalError();
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Backend unavailable');
            const data = await response.json();
            if (Array.isArray(data)) {
                recordsList = data;
                renderRecordsTable(recordsList);
                return;
            }
        } catch (err) {
            console.warn('API fetch unvailable, using local storage session:', err);
        }

        // Fallback to Local Storage
        try {
            const localData = localStorage.getItem('aeterna_records');
            recordsList = localData ? JSON.parse(localData) : [];
        } catch (e) {
            recordsList = [];
        }
        renderRecordsTable(recordsList);
    }

    /**
     * Handle Form Submission & Calculate Age
     */
    async function handleFormSubmit(e) {
        e.preventDefault();
        hideGlobalError();

        const nameValue = inputFullName.value.trim();
        const dobValue = inputDob.value;

        // Form Validation
        let isValid = true;

        if (!nameValue) {
            showFieldError(inputFullName, nameError, 'Full Name is required.');
            isValid = false;
        } else if (nameValue.length < 2) {
            showFieldError(inputFullName, nameError, 'Name must be at least 2 characters long.');
            isValid = false;
        }

        if (!dobValue) {
            showFieldError(inputDob, dobError, 'Date of Birth is required.');
            isValid = false;
        } else {
            const selectedDate = new Date(dobValue);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate > today) {
                showFieldError(inputDob, dobError, 'Date of Birth cannot be in the future.');
                isValid = false;
            }
        }

        if (!isValid) return;

        // Set Loading State
        setSubmittingState(true);

        const payload = {
            name: nameValue,
            dob: dobValue
        };

        let createdRecord = null;

        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                createdRecord = await response.json();
            }
        } catch (netErr) {
            console.warn('API submission failed, computing locally:', netErr);
        }

        // Fallback to instant client-side calculation if API fails/tunnels
        if (!createdRecord) {
            const ageString = calculateAgeJS(dobValue);
            createdRecord = {
                id: Date.now(),
                name: nameValue,
                dob: dobValue,
                calculatedAge: ageString,
                createdTimestamp: new Date().toISOString()
            };
        }

        try {
            // Update Top Left Panel ("Your Details")
            renderResultDetails(createdRecord.name, createdRecord.dob, createdRecord.calculatedAge);

            // Prepend new record to list and update Local Storage
            recordsList.unshift(createdRecord);
            try { localStorage.setItem('aeterna_records', JSON.stringify(recordsList)); } catch (e) {}
            renderRecordsTable(recordsList, createdRecord.id);

            // Reset Input Form
            ageForm.reset();
        } catch (err) {
            console.error('Render error:', err);
        } finally {
            setSubmittingState(false);
        }
    }

    /**
     * Render the "Your Details" Summary Card
     */
    function renderResultDetails(name, dob, ageString) {
        resultName.textContent = name;
        resultDobFormatted.textContent = formatDate(dob);
        resultAgeDisplay.textContent = ageString;

        // Update Avatar Initial
        const initial = name ? name.charAt(0).toUpperCase() : 'U';
        userAvatar.innerHTML = `<span style="font-family: var(--font-heading); font-weight:800; font-size: 1.2rem;">${initial}</span>`;

        // Extract Years, Months, Days via Regex
        const match = ageString.match(/(\d+)\s*Years?,\s*(\d+)\s*Months?,\s*(\d+)\s*Days?/i);
        if (match) {
            statYears.textContent = match[1];
            statMonths.textContent = match[2];
            statDays.textContent = match[3];
        } else {
            statYears.textContent = '0';
            statMonths.textContent = '0';
            statDays.textContent = '0';
        }
    }

    /**
     * Render Records Table with Sequential Serial Numbers (S.No.)
     */
    function renderRecordsTable(records, highlightedId = null) {
        recordsCounter.textContent = records.length;

        if (records.length === 0) {
            recordsTbody.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        recordsTbody.innerHTML = records.map((rec, index) => {
            const serialNo = index + 1; // Sequential S.No. (1, 2, 3...)
            const isNew = rec.id === highlightedId;
            return `
                <tr id="row-${rec.id}" class="${isNew ? 'row-enter' : ''}">
                    <td class="td-sno">${serialNo}</td>
                    <td class="td-name">${escapeHtml(rec.name)}</td>
                    <td>${formatDate(rec.dob)}</td>
                    <td class="td-age">${escapeHtml(rec.calculatedAge)}</td>
                    <td>${formatDateTime(rec.createdTimestamp)}</td>
                    <td style="text-align: center;">
                        <button 
                            type="button" 
                            class="btn-delete-row" 
                            data-id="${rec.id}" 
                            data-name="${escapeHtml(rec.name)}"
                            title="Delete Record"
                            aria-label="Delete Record for ${escapeHtml(rec.name)}"
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 6h18"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                <line x1="10" y1="11" x2="10" y2="17"/>
                                <line x1="14" y1="11" x2="14" y2="17"/>
                            </svg>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        // Attach Delete Listeners
        document.querySelectorAll('.btn-delete-row').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetBtn = e.currentTarget;
                const id = targetBtn.getAttribute('data-id');
                const name = targetBtn.getAttribute('data-name');
                openDeleteModal(id, name);
            });
        });
    }

    /**
     * Soft Delete Modal Flow
     */
    function openDeleteModal(id, name) {
        pendingDeleteId = id;
        deleteTargetName.textContent = name;
        deleteModal.classList.remove('hidden');
    }

    function closeDeleteModal() {
        pendingDeleteId = null;
        deleteModal.classList.add('hidden');
    }

    async function executeDeleteRecord() {
        if (!pendingDeleteId) return;

        deleteSpinner.classList.remove('hidden');
        btnConfirmDelete.disabled = true;

        try {
            const response = await fetch(`${API_BASE_URL}/${pendingDeleteId}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Failed to delete record.');

            const rowEl = document.getElementById(`row-${pendingDeleteId}`);
            if (rowEl) {
                rowEl.classList.add('row-exit');
                setTimeout(() => {
                    recordsList = recordsList.filter(r => r.id.toString() !== pendingDeleteId.toString());
                    renderRecordsTable(recordsList);
                    closeDeleteModal();
                }, 300);
            } else {
                recordsList = recordsList.filter(r => r.id.toString() !== pendingDeleteId.toString());
                renderRecordsTable(recordsList);
                closeDeleteModal();
            }

        } catch (err) {
            console.error('Delete error:', err);
            alert('Failed to delete record. Please try again.');
        } finally {
            deleteSpinner.classList.add('hidden');
            btnConfirmDelete.disabled = false;
        }
    }

    // Validation Helpers
    function showFieldError(inputEl, errorEl, message) {
        inputEl.classList.add('is-invalid');
        errorEl.textContent = message;
    }

    function clearFieldError(inputEl, errorEl) {
        inputEl.classList.remove('is-invalid');
        errorEl.textContent = '';
    }

    function showGlobalError(msg) {
        globalErrorMessage.textContent = msg;
        formGlobalError.classList.remove('hidden');
    }

    function hideGlobalError() {
        formGlobalError.classList.add('hidden');
    }

    function setSubmittingState(isSubmitting) {
        btnSubmit.disabled = isSubmitting;
        if (isSubmitting) {
            btnSpinner.classList.remove('hidden');
            btnIcon.classList.add('hidden');
            btnText.textContent = 'Calculating & Archiving...';
        } else {
            btnSpinner.classList.add('hidden');
            btnIcon.classList.remove('hidden');
            btnText.textContent = 'Calculate Age & Save Record';
        }
    }

    function resetForm() {
        ageForm.reset();
        clearFieldError(inputFullName, nameError);
        clearFieldError(inputDob, dobError);
        hideGlobalError();
    }

    // Date Formatters
    function formatDate(dateStr) {
        if (!dateStr) return '—';
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const [y, m, d] = parts;
            const dateObj = new Date(y, m - 1, d);
            return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }
        return dateStr;
    }

    function formatDateTime(isoStr) {
        if (!isoStr) return '—';
        const dateObj = new Date(isoStr);
        return dateObj.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    /**
     * Animated Futuristic Cyber Tech Grid Background (Pinterest Cyberpunk HUD Style)
     */
    function initCyberBackground() {
        const canvas = document.createElement('canvas');
        canvas.id = 'cyberCanvas';
        document.body.prepend(canvas);
        const ctx = canvas.getContext('2d');

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        // Glowing Circuit Pulses & Nodes
        const pulses = [];
        const pulseCount = 45;

        for (let i = 0; i < pulseCount; i++) {
            pulses.push({
                x: Math.random() * width,
                y: Math.random() * height,
                len: 30 + Math.random() * 90,
                speed: 1.2 + Math.random() * 2.8,
                dir: Math.random() > 0.5 ? 'h' : 'v',
                opacity: 0.3 + Math.random() * 0.7,
                color: Math.random() > 0.35 ? '#38bdf8' : '#00f0ff'
            });
        }

        function renderFrame() {
            ctx.clearRect(0, 0, width, height);

            // 1. Deep Space Tech Gradient
            const bgGrad = ctx.createRadialGradient(width / 2, height * 0.55, 40, width / 2, height / 2, Math.max(width, height));
            bgGrad.addColorStop(0, '#0a1d37');
            bgGrad.addColorStop(0.45, '#040d1f');
            bgGrad.addColorStop(1, '#02050e');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);

            const horizonY = height * 0.58;

            // 2. Perspective 3D Grid (Floor)
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
            ctx.lineWidth = 1;

            const totalVLines = 32;
            const centerX = width / 2;

            for (let i = -totalVLines / 2; i <= totalVLines / 2; i++) {
                const topX = centerX + i * (width / totalVLines) * 0.18;
                const bottomX = centerX + i * (width / totalVLines) * 1.8;
                ctx.beginPath();
                ctx.moveTo(topX, horizonY);
                ctx.lineTo(bottomX, height);
                ctx.stroke();
            }

            const floorRows = 16;
            for (let i = 0; i < floorRows; i++) {
                const progress = (i / floorRows);
                const y = horizonY + Math.pow(progress, 2.2) * (height - horizonY);
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            // 3. Perspective 3D Grid (Ceiling)
            for (let i = -totalVLines / 2; i <= totalVLines / 2; i++) {
                const bottomX = centerX + i * (width / totalVLines) * 0.18;
                const topX = centerX + i * (width / totalVLines) * 1.8;
                ctx.beginPath();
                ctx.moveTo(bottomX, horizonY);
                ctx.lineTo(topX, 0);
                ctx.stroke();
            }
            for (let i = 0; i < 12; i++) {
                const progress = (i / 12);
                const y = horizonY - Math.pow(progress, 2.2) * horizonY;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }
            ctx.restore();

            // 4. Central Glowing Lens Flare Horizon
            ctx.save();
            const flareGrad = ctx.createRadialGradient(centerX, horizonY, 0, centerX, horizonY, width * 0.45);
            flareGrad.addColorStop(0, 'rgba(0, 240, 255, 0.85)');
            flareGrad.addColorStop(0.2, 'rgba(56, 189, 248, 0.35)');
            flareGrad.addColorStop(0.6, 'rgba(14, 165, 233, 0.08)');
            flareGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = flareGrad;
            ctx.fillRect(0, horizonY - 140, width, 280);

            // Intense Laser Horizon Line
            const lineGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
            lineGrad.addColorStop(0, 'transparent');
            lineGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.6)');
            lineGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
            lineGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.6)');
            lineGrad.addColorStop(1, 'transparent');
            ctx.strokeStyle = lineGrad;
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(0, horizonY);
            ctx.lineTo(width, horizonY);
            ctx.stroke();
            ctx.restore();

            // 5. Animated Moving Cyber Circuit Trails & Nodes
            ctx.save();
            pulses.forEach(p => {
                if (p.dir === 'h') {
                    p.x += p.speed;
                    if (p.x > width + p.len) p.x = -p.len;

                    const grad = ctx.createLinearGradient(p.x - p.len, p.y, p.x, p.y);
                    grad.addColorStop(0, 'transparent');
                    grad.addColorStop(1, p.color);
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(p.x - p.len, p.y);
                    ctx.lineTo(p.x, p.y);
                    ctx.stroke();

                    ctx.fillStyle = '#ffffff';
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 8;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    p.y += p.speed;
                    if (p.y > height + p.len) p.y = -p.len;

                    const grad = ctx.createLinearGradient(p.x, p.y - p.len, p.x, p.y);
                    grad.addColorStop(0, 'transparent');
                    grad.addColorStop(1, p.color);
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y - p.len);
                    ctx.lineTo(p.x, p.y);
                    ctx.stroke();

                    ctx.fillStyle = '#ffffff';
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 8;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            ctx.restore();

            requestAnimationFrame(renderFrame);
        }

        renderFrame();
    }
});
