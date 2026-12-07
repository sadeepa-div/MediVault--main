# 1. Create Resource Group

resource "azurerm_resource_group" "medivault" {
  name     = var.resource_group_name
  location = var.location
}


# 2. Create Virtual Network

resource "azurerm_virtual_network" "medivault" {
  name                = "medivault-vnet"
  address_space       = ["10.0.0.0/16"]
  location            = azurerm_resource_group.medivault.location
  resource_group_name = azurerm_resource_group.medivault.name
}


# 3. Create Subnet

resource "azurerm_subnet" "medivault" {
  name                 = "medivault-subnet"
  resource_group_name  = azurerm_resource_group.medivault.name
  virtual_network_name = azurerm_virtual_network.medivault.name
  address_prefixes     = ["10.0.1.0/24"]
}


# 4. Create Public IP Address

resource "azurerm_public_ip" "medivault" {
  name                = "medivault-ip"
  location            = azurerm_resource_group.medivault.location
  resource_group_name = azurerm_resource_group.medivault.name
  allocation_method   = "Static"
  sku                 = "Standard"
  domain_name_label   = "medivault"
}


# 5. Create Network Security Group

resource "azurerm_network_security_group" "medivault" {
  name                = "medivault-nsg"
  location            = azurerm_resource_group.medivault.location
  resource_group_name = azurerm_resource_group.medivault.name

  security_rule {
    name                       = "Allow-SSH"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = var.allowed_ip
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Allow-MediVault"
    priority                   = 110
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }
}


# 6. Create Network Interface

resource "azurerm_network_interface" "medivault" {
  name                = "medivault-nic"
  location            = azurerm_resource_group.medivault.location
  resource_group_name = azurerm_resource_group.medivault.name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.medivault.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.medivault.id
  }
}


# 7. Connect Security Group to Network Interface

resource "azurerm_network_interface_security_group_association" "medivault" {
  network_interface_id      = azurerm_network_interface.medivault.id
  network_security_group_id = azurerm_network_security_group.medivault.id
}


# 8. Create Ubuntu Virtual Machine

resource "azurerm_linux_virtual_machine" "medivault" {
  name                = var.vm_name
  resource_group_name = azurerm_resource_group.medivault.name
  location            = azurerm_resource_group.medivault.location
  size                = var.vm_size
  admin_username      = var.admin_username

  disable_password_authentication = true

  network_interface_ids = [
    azurerm_network_interface.medivault.id
  ]

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(pathexpand(var.ssh_public_key_path))
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
    disk_size_gb         = 30
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  depends_on = [
    azurerm_network_interface_security_group_association.medivault
  ]

  tags = {
    Project     = "MediVault"
    Environment = "Development"
    ManagedBy   = "Terraform"
  }
}
