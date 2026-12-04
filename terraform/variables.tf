variable "subscription_id" {
  description = "Azure subscription ID"
  type        = string
}

variable "location" {
  description = "Azure resource region"
  type        = string
  default     = "indiasouthcentral"
}

variable "resource_group_name" {
  description = "Resource group name"
  type        = string
  default     = "medivault-rg"
}

variable "vm_name" {
  description = "Virtual machine name"
  type        = string
  default     = "medivault-vm"
}

variable "vm_size" {
  description = "Azure virtual machine size"
  type        = string
  default     = "Standard_B2s_v2"
}

variable "admin_username" {
  description = "Virtual machine username"
  type        = string
  default     = "azureuser"
}

variable "ssh_public_key_path" {
  description = "SSH public key path"
  type        = string
  default     = "~/.ssh/medivault_azure.pub"
}

variable "allowed_ip" {
  description = "Authorized source IP in CIDR format"
  type        = string
}
