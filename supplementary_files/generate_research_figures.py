import matplotlib.pyplot as plt
import numpy as np
import os

# Set style for academic publication
plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')
plt.rcParams['font.sans-serif'] = 'Arial'
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['axes.edgecolor'] = '#333333'
plt.rcParams['axes.linewidth'] = 0.8

output_dir = r"c:\Users\Surface\OneDrive\Desktop\LoKr\supplementary_files"
os.makedirs(output_dir, exist_ok=True)

# -------------------------------------------------------------
# Figure 1: Encryption & Decryption Execution Times (128-bit & 256-bit)
# Comparing LoKr (AES-256-GCM, ASCON-128a) vs Baskar et al. (2024) (DSA+RSA, RSA, DSA)
# -------------------------------------------------------------
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5.5), dpi=300)

labels = ['DSA (Baskar)', 'RSA (Baskar)', 'DSA+RSA (Baskar)', 'ASCON-128a (LoKr)', 'AES-256-GCM (LoKr)']
x = np.arange(len(labels))
width = 0.35

# 128-bit payload
enc_128 = [27.0, 29.0, 24.0, 3.78, 0.073]
dec_128 = [696.0, 24.0, 23.0, 3.01, 0.039]

rects1 = ax1.bar(x - width/2, enc_128, width, label='Encryption', color='#1f77b4', edgecolor='black', linewidth=0.6)
rects2 = ax1.bar(x + width/2, dec_128, width, label='Decryption', color='#ff7f0e', edgecolor='black', linewidth=0.6)

ax1.set_ylabel('Execution Time (ms) [Log Scale]', fontsize=11, fontweight='bold')
ax1.set_title('(a) Payload: 128 bits / bytes', fontsize=12, fontweight='bold')
ax1.set_xticks(x)
ax1.set_xticklabels(labels, rotation=25, ha='right', fontsize=9.5)
ax1.set_yscale('log')
ax1.legend(loc='upper right', frameon=True)
ax1.grid(True, which="both", ls="--", alpha=0.5)

# 256-bit payload
enc_256 = [776.0, 491.0, 420.0, 6.20, 0.078]
dec_256 = [3739.0, 319.0, 270.0, 5.80, 0.045]

rects3 = ax2.bar(x - width/2, enc_256, width, label='Encryption', color='#2ca02c', edgecolor='black', linewidth=0.6)
rects4 = ax2.bar(x + width/2, dec_256, width, label='Decryption', color='#d62728', edgecolor='black', linewidth=0.6)

ax2.set_ylabel('Execution Time (ms) [Log Scale]', fontsize=11, fontweight='bold')
ax2.set_title('(b) Payload: 256 bits / bytes', fontsize=12, fontweight='bold')
ax2.set_xticks(x)
ax2.set_xticklabels(labels, rotation=25, ha='right', fontsize=9.5)
ax2.set_yscale('log')
ax2.legend(loc='upper right', frameon=True)
ax2.grid(True, which="both", ls="--", alpha=0.5)

plt.tight_layout()
fig.savefig(os.path.join(output_dir, "fig1_cryptographic_latency_comparison.png"))
plt.close(fig)

# -------------------------------------------------------------
# Figure 2: KDF Hardness vs Latency Comparison
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 5.5), dpi=300)

schemes = [
    'KeePass\n(SHA256 6k)',
    'Dashlane\n(PBKDF2 10k)',
    'Mwamba (2021)\n(MD5 + SHA512)',
    'LastPass\n(PBKDF2 100k)',
    'OWASP Min\n(PBKDF2 100k)',
    'LoKr Client\n(PBKDF2 600k)',
    'OWASP Min\n(Argon2id 64MB)',
    'LoKr Backend\n(Argon2id 256MB)'
]

latencies = [12.4, 21.0, 18.5, 206.1, 201.8, 1304.2, 550.8, 1161.3]
colors = ['#aec7e8', '#aec7e8', '#aec7e8', '#ffbb78', '#ffbb78', '#1f77b4', '#98df8a', '#2ca02c']

bars = ax.bar(schemes, latencies, color=colors, edgecolor='black', linewidth=0.7)
ax.set_ylabel('Derivation Execution Time (ms)', fontsize=11, fontweight='bold')
ax.set_title('Key Derivation Hardness vs Latency Trade-Off\n(Defense against GPU/ASIC Offline Brute-Force Attacks)', fontsize=12, fontweight='bold')
ax.grid(axis='y', linestyle='--', alpha=0.7)

for bar in bars:
    height = bar.get_height()
    ax.annotate(f'{height:.1f} ms',
                xy=(bar.get_x() + bar.get_width() / 2, height),
                xytext=(0, 4),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=9, fontweight='bold')

plt.tight_layout()
fig.savefig(os.path.join(output_dir, "fig2_kdf_hardness_vs_latency.png"))
plt.close(fig)

# -------------------------------------------------------------
# Figure 3: System Security vs Availability Trade-Off (Mwamba et al. Comparison)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 5), dpi=300)

categories = ['Decentralized Security', 'Encryption Model', 'Secure Transmission', 'System Availability']
lokr_scores = [100.0, 100.0, 100.0, 95.0]
mwamba_scores = [100.0, 100.0, 100.0, 13.0]
lastpass_scores = [12.5, 37.5, 87.0, 100.0]
keepass_scores = [75.0, 25.0, 50.0, 12.5]

x = np.arange(len(categories))
width = 0.2

ax.bar(x - 1.5*width, lokr_scores, width, label='LoKr (Proposed)', color='#2ca02c', edgecolor='black')
ax.bar(x - 0.5*width, mwamba_scores, width, label='Mwamba & Kahonge (2021)', color='#1f77b4', edgecolor='black')
ax.bar(x + 0.5*width, lastpass_scores, width, label='LastPass', color='#d62728', edgecolor='black')
ax.bar(x + 1.5*width, keepass_scores, width, label='KeePass', color='#ff7f0e', edgecolor='black')

ax.set_ylabel('Evaluation Confidence / Resilience Score (%)', fontsize=11, fontweight='bold')
ax.set_title('Security vs. Availability Trade-off: Resolving the 13% Availability Collapse', fontsize=12, fontweight='bold')
ax.set_xticks(x)
ax.set_xticklabels(categories, fontsize=10.5, fontweight='bold')
ax.set_ylim(0, 115)
ax.legend(loc='lower left', frameon=True)
ax.grid(axis='y', linestyle='--', alpha=0.7)

plt.tight_layout()
fig.savefig(os.path.join(output_dir, "fig3_security_vs_availability_comparison.png"))
plt.close(fig)

# -------------------------------------------------------------
# Figure 4: Ablation Study - Asmuth-Bloom Threshold Secret Sharing
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8, 5), dpi=300)

threshold_schemes = ['Split (t=2, n=3)', 'Reconstruct (t=2, n=3)', 'Split (t=3, n=5)', 'Reconstruct (t=3, n=5)']
times = [22.71, 0.83, 31.26, 1.15]
colors = ['#3b528b', '#5ec962', '#3b528b', '#5ec962']

bars = ax.bar(threshold_schemes, times, color=colors, edgecolor='black', linewidth=0.7, width=0.55)
ax.set_ylabel('Execution Time (ms)', fontsize=11, fontweight='bold')
ax.set_title('Ablation Study: Asmuth-Bloom CRT Threshold Secret Sharing Latency', fontsize=12, fontweight='bold')
ax.grid(axis='y', linestyle='--', alpha=0.7)

for bar in bars:
    height = bar.get_height()
    ax.annotate(f'{height:.2f} ms',
                xy=(bar.get_x() + bar.get_width() / 2, height),
                xytext=(0, 4),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=9.5, fontweight='bold')

plt.tight_layout()
fig.savefig(os.path.join(output_dir, "fig4_ablation_asmuth_bloom.png"))
plt.close(fig)

print("All publication figures successfully generated in:", output_dir)
