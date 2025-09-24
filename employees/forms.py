from django import forms
from django.contrib.auth.models import User
from .models import Employee, Document

class EmployeeForm(forms.ModelForm):
    username = forms.CharField(max_length=150)
    password = forms.CharField(widget=forms.PasswordInput)
    first_name = forms.CharField(max_length=30)
    last_name = forms.CharField(max_length=30)
    email = forms.EmailField()
    
    class Meta:
        model = Employee
        fields = ['employee_id', 'position', 'department', 'role', 'phone_number', 'address']
    
    def clean_employee_id(self):
        employee_id = self.cleaned_data['employee_id']
        if Employee.objects.filter(employee_id=employee_id).exists():
            raise forms.ValidationError('Employee ID already exists')
        return employee_id
    
    def clean_username(self):
        username = self.cleaned_data['username']
        if User.objects.filter(username=username).exists():
            raise forms.ValidationError('Username already exists')
        return username

class DocumentForm(forms.ModelForm):
    class Meta:
        model = Document
        fields = ['title', 'document_type', 'file']
        widgets = {
            'file': forms.FileInput(attrs={'accept': '.pdf,.doc,.docx,.jpg,.jpeg,.png'})
        }

class EmployeeUpdateForm(forms.ModelForm):
    class Meta:
        model = Employee
        fields = ['position', 'department', 'role', 'phone_number', 'address']