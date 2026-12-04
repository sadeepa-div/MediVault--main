output "public_ip_address" {
  description = "Public IP address of MediVault VM"
  value       = azurerm_public_ip.medivault.ip_address
}

output "vm_name" {
  description = "Azure virtual machine name"
  value       = azurerm_linux_virtual_machine.medivault.name
}

output "resource_group_name" {
  description = "Azure resource group name"
  value       = azurerm_resource_group.medivault.name
}

output "admin_username" {
  description = "SSH username"
  value       = var.admin_username
}

output "ssh_command" {
  description = "SSH connection command"
  value       = "ssh -i ~/.ssh/medivault_azure ${var.admin_username}@${azurerm_public_ip.medivault.ip_address}"
}

output "application_url" {
  description = "MediVault application URL after deployment"
  value       = "http://${azurerm_public_ip.medivault.ip_address}:5000"
}
