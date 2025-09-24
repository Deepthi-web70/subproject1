from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib import messages
from django.contrib.auth import login, authenticate
from .models import Employee, Document
from .forms import EmployeeForm, DocumentForm, EmployeeUpdateForm

def is_admin(user):
    try:
        return user.employee.role == 'admin'
    except:
        return False

def is_hr_or_admin(user):
    try:
        return user.employee.role in ['admin', 'hr']
    except:
        return False

def custom_login(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid username or password')
    return render(request, 'employees/login.html')

@login_required
def dashboard(request):
    try:
        user_role = request.user.employee.role
        employee = request.user.employee
    except:
        # If user doesn't have employee profile, redirect to admin or create one
        if request.user.is_superuser:
            return redirect('/admin/')
        else:
            messages.error(request, 'Please contact administrator to set up your employee profile')
            return redirect('custom_login')
    
    context = {
        'role': user_role,
        'employee': employee
    }
    return render(request, 'employees/dashboard.html', context)

@login_required
@user_passes_test(is_hr_or_admin)
def add_employee(request):
    if request.method == 'POST':
        form = EmployeeForm(request.POST)
        if form.is_valid():
            # Create user account
            user = User.objects.create_user(
                username=form.cleaned_data['username'],
                password=form.cleaned_data['password'],
                first_name=form.cleaned_data['first_name'],
                last_name=form.cleaned_data['last_name'],
                email=form.cleaned_data['email']
            )
            
            # Create employee profile
            employee = Employee.objects.create(
                user=user,
                employee_id=form.cleaned_data['employee_id'],
                position=form.cleaned_data['position'],
                department=form.cleaned_data['department'],
                role=form.cleaned_data['role'],
                phone_number=form.cleaned_data['phone_number'],
                address=form.cleaned_data['address']
            )
            
            messages.success(request, 'Employee added successfully!')
            return redirect('employee_list')
    else:
        form = EmployeeForm()
    
    return render(request, 'employees/add_employee.html', {'form': form})

@login_required
@user_passes_test(is_hr_or_admin)
def employee_list(request):
    employees = Employee.objects.all().select_related('user')
    return render(request, 'employees/employee_list.html', {'employees': employees})

@login_required
def employee_detail(request, employee_id):
    employee = get_object_or_404(Employee, id=employee_id)
    
    # Check if user has permission to view
    if not (request.user.employee.role in ['admin', 'hr'] or request.user.employee == employee):
        messages.error(request, 'You do not have permission to view this profile.')
        return redirect('dashboard')
    
    return render(request, 'employees/employee_detail.html', {'employee': employee})

@login_required
def add_document(request, employee_id):
    employee = get_object_or_404(Employee, id=employee_id)
    
    # Check if user has permission
    if not (request.user.employee.role in ['admin', 'hr'] or request.user.employee == employee):
        messages.error(request, 'You do not have permission to add documents.')
        return redirect('dashboard')
    
    if request.method == 'POST':
        form = DocumentForm(request.POST, request.FILES)
        if form.is_valid():
            document = form.save(commit=False)
            document.employee = employee
            document.save()
            messages.success(request, 'Document uploaded successfully!')
            return redirect('document_list', employee_id=employee.id)
    else:
        form = DocumentForm()
    
    return render(request, 'employees/add_document.html', {'form': form, 'employee': employee})

@login_required
def document_list(request, employee_id):
    employee = get_object_or_404(Employee, id=employee_id)
    
    # Check if user has permission
    if not (request.user.employee.role in ['admin', 'hr'] or request.user.employee == employee):
        messages.error(request, 'You do not have permission to view documents.')
        return redirect('dashboard')
    
    documents = Document.objects.filter(employee=employee)
    return render(request, 'employees/document_list.html', {'documents': documents, 'employee': employee})

@login_required
@user_passes_test(is_hr_or_admin)
def edit_employee(request, employee_id):
    employee = get_object_or_404(Employee, id=employee_id)
    
    if request.method == 'POST':
        form = EmployeeUpdateForm(request.POST, instance=employee)
        if form.is_valid():
            form.save()
            messages.success(request, 'Employee updated successfully!')
            return redirect('employee_detail', employee_id=employee.id)
    else:
        form = EmployeeUpdateForm(instance=employee)
    
    return render(request, 'employees/edit_employee.html', {'form': form, 'employee': employee})

@login_required
@user_passes_test(is_admin)
def delete_employee(request, employee_id):
    employee = get_object_or_404(Employee, id=employee_id)
    
    if request.method == 'POST':
        user = employee.user
        employee.delete()
        user.delete()
        messages.success(request, 'Employee deleted successfully!')
        return redirect('employee_list')
    
    return render(request, 'employees/confirm_delete.html', {'employee': employee})