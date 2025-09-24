// Centralized JavaScript for Employee Management System
// Handles common UI interactions, validations, and enhancements

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips and popovers (Bootstrap)
    initializeTooltips();
    
    // Handle password visibility toggles
    handlePasswordToggles();
    
    // Handle file previews and validations
    handleFileUploads();
    
    // Handle form submissions with loading states
    handleFormSubmissions();
    
    // Handle search and filter auto-submits
    handleSearchFilters();
    
    // Handle delete confirmations (for links/buttons)
    handleDeleteConfirmations();
    
    // Handle modal interactions (e.g., document preview)
    handleModals();
    
    // Handle pagination clicks (preserve query params)
    handlePagination();
});

// Initialize Bootstrap tooltips for elements with title or data-bs-toggle="tooltip"
function initializeTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[title], [data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Toggle password visibility for all password inputs
function handlePasswordToggles() {
    const passwordFields = document.querySelectorAll('input[type="password"]');
    passwordFields.forEach(function(field) {
        // Create eye icon if not already present
        if (!field.parentNode.querySelector('.password-toggle')) {
            const toggleIcon = document.createElement('i');
            toggleIcon.className = 'fas fa-eye password-toggle position-absolute top-50 end-0 me-3 translate-middle-y text-muted';
            toggleIcon.style.cursor = 'pointer';
            toggleIcon.style.zIndex = '5';
            field.parentNode.style.position = 'relative';
            field.parentNode.appendChild(toggleIcon);
            
            // Event listener for toggle
            toggleIcon.addEventListener('click', function() {
                const type = field.getAttribute('type') === 'password' ? 'text' : 'password';
                field.setAttribute('type', type);
                this.classList.toggle('fa-eye');
                this.classList.toggle('fa-eye-slash');
            });
        }
    });
}

// Handle file upload previews and client-side validation
function handleFileUploads() {
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(function(input) {
        input.addEventListener('change', function(e) {
            const file = e.target.files[0];
            const previewDiv = document.getElementById('filePreview') || input.parentNode.querySelector('.file-preview');
            
            if (file) {
                // File size validation (10MB max)
                if (file.size > 10 * 1024 * 1024) {
                    showAlert('File size must be less than 10MB.', 'error');
                    e.target.value = '';
                    return;
                }
                
                // File type validation (common document/image types)
                const allowedTypes = [
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'image/jpeg', 'image/png', 'image/jpg',
                    'text/plain'
                ];
                if (!allowedTypes.includes(file.type)) {
                    showAlert('Unsupported file type. Please upload PDF, DOC, DOCX, JPG, PNG, or TXT.', 'error');
                    e.target.value = '';
                    return;
                }
                
                // Show preview if container exists
                if (previewDiv) {
                    previewDiv.classList.remove('d-none');
                    const previewContent = previewDiv.querySelector('#previewContent') || previewDiv;
                    
                    if (file.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = function(e) {
                            previewContent.innerHTML = `<img src="${e.target.result}" alt="Preview" class="img-fluid rounded" style="max-width: 200px; max-height: 200px;">`;
                        };
                        reader.readAsDataURL(file);
                    } else if (file.type === 'application/pdf') {
                        previewContent.innerHTML = `
                            <div class="text-center">
                                <i class="fas fa-file-pdf fa-3x text-danger mb-2"></i>
                                <p class="mb-0">PDF: ${file.name}</p>
                                <small class="text-muted">Preview not available. Download to view.</small>
                            </div>
                        `;
                    } else {
                        previewContent.innerHTML = `
                            <div class="text-center">
                                <i class="fas fa-file-alt fa-3x text-secondary mb-2"></i>
                                <p class="mb-0">File: ${file.name}</p>
                                <small class="text-muted">Preview not available for this type.</small>
                            </div>
                        `;
                    }
                }
            } else if (previewDiv) {
                previewDiv.classList.add('d-none');
            }
        });
    });
}

// Handle form submissions with loading states and basic validation
function handleFormSubmissions() {
    const forms = document.querySelectorAll('form');
    forms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            // Bootstrap validation
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
                form.classList.add('was-validated');
                return false;
            }
            
            // Custom validations (e.g., password match for registration)
            const password1 = form.querySelector('input[name="password1"], input[name="password"]');
            const password2 = form.querySelector('input[name="password2"]');
            if (password1 && password2 && password1.value !== password2.value) {
                e.preventDefault();
                showAlert('Passwords do not match. Please check and try again.', 'error');
                return false;
            }
            
            // Terms checkbox (if present)
            const termsCheckbox = form.querySelector('input[type="checkbox"][required]');
            if (termsCheckbox && !termsCheckbox.checked) {
                e.preventDefault();
                showAlert('Please agree to the terms and conditions.', 'error');
                return false;
            }
            
            // Add loading state to submit button
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
                submitBtn.disabled = true;
                
                // Reset on error (optional: listen for form errors via AJAX if implemented)
                form.addEventListener('error', function() {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, { once: true });
            }
        });
    });
}

// Handle search and filter auto-submits (e.g., dropdown changes)
function handleSearchFilters() {
    const filterSelects = document.querySelectorAll('select[name="document_type"], select[name="sort"], select[name="filter"]');
    filterSelects.forEach(function(select) {
        select.addEventListener('change', function() {
            const form = select.closest('form');
            if (form) {
                form.submit();
            }
        });
    });
    
    // Search input auto-submit on Enter (prevent page reload if needed)
    const searchInputs = document.querySelectorAll('input[name="search"]');
    searchInputs.forEach(function(input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const form = input.closest('form');
                if (form) {
                    form.submit();
                }
            }
        });
    });
}

// Handle delete confirmations for links/buttons with data-confirm
function handleDeleteConfirmations() {
    const deleteTriggers = document.querySelectorAll('a[href*="delete"], button[data-delete]');
    deleteTriggers.forEach(function(trigger) {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            const url = this.href || this.dataset.delete;
            const title = this.dataset.confirmTitle || 'Item';
            const message = this.dataset.confirmMessage || 'Are you sure you want to delete this? This action cannot be undone!';
            
            if (confirm(message)) {
                // For forms, submit the form
                const form = this.closest('form');
                if (form) {
                    form.submit();
                    return;
                }
                
                // For links, perform AJAX delete (optional) or redirect
                if (url) {
                    if (this.dataset.ajax === 'true') {
                        performAjaxDelete(url, title);
                    } else {
                        window.location.href = url;
                    }
                }
            }
        });
    });
}

// Perform AJAX delete (requires server to handle AJAX responses)
function performAjaxDelete(url, title) {
    fetch(url, {
        method: 'POST',
        headers: {
            'X-CSRFToken': getCookie('csrftoken'),
            'X-Requested-With': 'XMLHttpRequest'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(`${title} deleted successfully!`, 'success');
            // Reload or remove element (e.g., row in table)
            location.reload(); // Simple reload; customize as needed
        } else {
            showAlert(data.error || 'Deletion failed.', 'error');
        }
    })
    .catch(error => {
        showAlert('An error occurred. Please try again.', 'error');
        console.error('Delete error:', error);
    });
}

// Handle modals (e.g., document preview)
function handleModals() {
    // Generic modal show/hide (Bootstrap handles most)
    const modalTriggers = document.querySelectorAll('[data-bs-toggle="modal"]');
    modalTriggers.forEach(function(trigger) {
        trigger.addEventListener('click', function() {
            const modalId = this.dataset.bsTarget;
            const modal = bootstrap.Modal.getOrCreateInstance(document.querySelector(modalId));
            modal.show();
        });
    });
    
    // Specific: Document preview modal
    window.previewDocument = function(fileUrl) {
        const previewFrame = document.getElementById('previewFrame');
        const downloadLink = document.getElementById('downloadLink');
        if (previewFrame && downloadLink) {
            previewFrame.src = fileUrl;
            downloadLink.href = fileUrl;
            const modal = new bootstrap.Modal(document.getElementById('documentPreviewModal'));
            modal.show();
        }
    };
    
    // Edit profile modal/redirect
    window.editProfile = function(employeeId) {
        if (confirm('Redirect to edit profile?')) {
            window.location.href = `/employees/${employeeId}/edit/`;
        }
    };
}

// Handle pagination (preserve query parameters)
function handlePagination() {
    const pageLinks = document.querySelectorAll('.pagination a.page-link');
    pageLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            // Preserve existing query params (e.g., search, filters)
            const url = new URL(this.href, window.location.origin);
            const currentParams = new URLSearchParams(window.location.search);
            url.search = currentParams.toString();
            this.href = url.toString();
        });
    });
}

// Utility: Show alert messages (integrates with Django messages or custom)
function showAlert(message, type = 'info') {
    // If Django messages container exists, add to it
    const messagesContainer = document.getElementById('messages-container') || document.querySelector('.alerts-container');
    if (messagesContainer) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        messagesContainer.prepend(alertDiv);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alertDiv);
            bsAlert.close();
        }, 5000);
    } else {
        // Fallback to browser alert
        alert(message);
    }
}

// Utility: Get CSRF token from cookies (for AJAX)
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Password strength checker (for registration/login forms)
function checkPasswordStrength(password, requirementsElement) {
    if (!requirementsElement) return;
    
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    };
    
    const listItems = requirementsElement.querySelectorAll('li');
    listItems.forEach((li, index) => {
        const keys = ['length', 'uppercase', 'lowercase', 'number', 'special'];
        const key = keys[index];
        if (checks[key]) {
            li.innerHTML = `<i class="fas fa-check-circle text-success"></i> ${li.textContent.trim()}`;
        } else {
            li.innerHTML = `<i class="fas fa-times-circle text-danger"></i> ${li.textContent.trim()}`;
        }
    });
    
    // Attach to input if not already
    const passwordInput = requirementsElement.previousElementSibling?.querySelector('input[type="password"]');
    if (passwordInput) {
        passwordInput.removeEventListener('input', passwordHandler);
        function passwordHandler() {
            checkPasswordStrength(this.value, requirementsElement);
        }
        passwordInput.addEventListener('input', passwordHandler);
    }
}

// Initialize password strength on load (for forms with requirements list)
const passwordRequirements = document.querySelectorAll('.password-requirements');
passwordRequirements.forEach(req => {
    const passwordInput = req.previousElementSibling?.querySelector('input[type="password"]');
    if (passwordInput) {
        checkPasswordStrength(passwordInput.value, req);
    }
});

// Export functions for global use (e.g., from templates)
window.EmployeeMgmt = {
    showAlert: showAlert,
    previewDocument: window.previewDocument,
    editProfile: window.editProfile,
    checkPasswordStrength: checkPasswordStrength
};