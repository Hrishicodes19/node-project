# GitHub Setup Guide

## Option 1: SSH Authentication (Recommended)

SSH uses SSH keys instead of username/password. This is more secure and convenient.

### Step 1: Check for Existing SSH Key

```bash
# Check if you already have an SSH key
ls -al ~/.ssh

# Look for files named:
# - id_rsa.pub
# - id_ed25519.pub
# - id_ecdsa.pub
```

### Step 2: Generate a New SSH Key (if needed)

```bash
# Generate a new SSH key (replace with your GitHub email)
ssh-keygen -t ed25519 -C "your_email@example.com"

# Press Enter to accept default file location
# Optionally set a passphrase for extra security
```

### Step 3: Add SSH Key to SSH Agent

```bash
# Start the ssh-agent
eval "$(ssh-agent -s)"

# Add your SSH key to the agent
ssh-add ~/.ssh/id_ed25519
# Or if you used default: ssh-add ~/.ssh/id_rsa
```

### Step 4: Copy Your Public Key

**Windows (PowerShell):**
```powershell
Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard
# Or
cat ~/.ssh/id_ed25519.pub
```

**Windows (CMD):**
```cmd
type %USERPROFILE%\.ssh\id_ed25519.pub
```

**Linux/Mac:**
```bash
cat ~/.ssh/id_ed25519.pub
# Copy the output
```

### Step 5: Add SSH Key to GitHub

1. Go to GitHub.com → Settings → SSH and GPG keys
2. Click "New SSH key"
3. Title: Give it a name (e.g., "My Laptop")
4. Key: Paste your public key
5. Click "Add SSH key"

### Step 6: Test SSH Connection

```bash
ssh -T git@github.com
```

You should see:
```
Hi username! You've successfully authenticated...
```

### Step 7: Initialize Git and Push

```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Screens & Playlists System"

# Add remote repository (replace with your GitHub username/repo)
git remote add origin git@github.com:YOUR_USERNAME/screens-playlists-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## Option 2: HTTPS with Personal Access Token

If you prefer HTTPS (username/password), GitHub now requires Personal Access Tokens instead of passwords.

### Step 1: Create Personal Access Token

1. Go to GitHub.com → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a name (e.g., "Screens Playlists Project")
4. Select scopes: `repo` (full control of private repositories)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)

### Step 2: Initialize Git and Push

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Screens & Playlists System"

# Add remote repository (replace with your GitHub username/repo)
git remote add origin https://github.com/YOUR_USERNAME/screens-playlists-system.git

# Push to GitHub (use token as password)
git branch -M main
git push -u origin main

# When prompted:
# Username: your_github_username
# Password: paste_your_personal_access_token
```

---

## Quick Reference

### SSH Commands
```bash
# Check remote URL
git remote -v

# Change remote to SSH
git remote set-url origin git@github.com:USERNAME/REPO.git

# Push
git push
```

### HTTPS Commands
```bash
# Check remote URL
git remote -v

# Change remote to HTTPS
git remote set-url origin https://github.com/USERNAME/REPO.git

# Push (will prompt for username/token)
git push
```

---

## Create .gitignore (Already Created)

The project already has a `.gitignore` file that excludes:
- `node_modules/`
- `.env` files
- `dist/` and `build/` folders
- IDE files

**Important**: Never commit `.env` files with real credentials!

---

## First-Time Git Setup (if needed)

```bash
# Set your name and email (one-time setup)
git config --global user.name "Your Name"
git config --global user.email "your_email@example.com"

# Verify
git config --list
```

---

## Troubleshooting

### SSH: Permission Denied
```bash
# Test connection
ssh -T git@github.com

# If it fails, check:
# 1. SSH key is added to GitHub
# 2. SSH agent is running: eval "$(ssh-agent -s)"
# 3. Key is added: ssh-add ~/.ssh/id_ed25519
```

### HTTPS: Authentication Failed
- Make sure you're using a Personal Access Token, not your password
- Token must have `repo` scope
- Check token hasn't expired

### Large Files
If you have large files, consider:
```bash
# Check file sizes
git ls-files | xargs ls -lh | sort -k5 -hr | head -10

# Use Git LFS for large files (if needed)
git lfs install
```

---

## Recommended: Use SSH

SSH is recommended because:
- ✅ More secure
- ✅ No need to enter credentials each time
- ✅ Works with 2FA enabled
- ✅ Industry standard

