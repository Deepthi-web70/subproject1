from django.urls import path
from . import views

urlpatterns = [
    path('accounts/login/', views.custom_login, name='custom_login'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('add-employee/', views.add_employee, name='add_employee'),
    path('employees/', views.employee_list, name='employee_list'),
    path('employee/<int:employee_id>/', views.employee_detail, name='employee_detail'),
    path('employee/<int:employee_id>/edit/', views.edit_employee, name='edit_employee'),
    path('employee/<int:employee_id>/delete/', views.delete_employee, name='delete_employee'),
    path('employee/<int:employee_id>/add-document/', views.add_document, name='add_document'),
    path('employee/<int:employee_id>/documents/', views.document_list, name='document_list'),
]