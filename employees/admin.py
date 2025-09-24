from django.contrib import admin
from .models import Employee, Document

@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['employee_id', 'user', 'position', 'department', 'role']
    list_filter = ['department', 'role']
    search_fields = ['employee_id', 'user__first_name', 'user__last_name']

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'employee', 'document_type', 'uploaded_at']
    list_filter = ['document_type', 'uploaded_at']
    search_fields = ['title', 'employee__user__username']