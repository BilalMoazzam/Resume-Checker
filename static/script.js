document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const fileListEl = document.getElementById('file-list');
    const analyzeBtn = document.getElementById('analyze-btn');
    const jobDescription = document.getElementById('job-description');
    
    const uploadSection = document.querySelector('.upload-section');
    const loadingOverlay = document.getElementById('loading-overlay');
    const resultsSection = document.getElementById('results-section');
    const resultsBody = document.getElementById('results-body');
    const resetBtn = document.getElementById('reset-btn');

    // State
    let selectedFiles = [];

    // Drag & Drop Events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFiles(e.target.files);
        }
    });

    // File Handling
    function handleFiles(files) {
        const allowedTypes = ['.pdf', '.docx'];
        
        Array.from(files).forEach(file => {
            const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
            if (allowedTypes.includes(ext)) {
                // Prevent duplicates based on name and size
                if (!selectedFiles.some(f => f.name === file.name && f.size === file.size)) {
                    selectedFiles.push(file);
                }
            } else {
                alert(`File ${file.name} is not supported. Please upload PDF or DOCX.`);
            }
        });
        
        updateFileUI();
    }

    function removeFile(index) {
        selectedFiles.splice(index, 1);
        updateFileUI();
    }

    function updateFileUI() {
        fileListEl.innerHTML = '';
        
        selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            
            const icon = file.name.endsWith('.pdf') ? 'ri-file-pdf-line' : 'ri-file-word-2-line';
            
            fileItem.innerHTML = `
                <i class="${icon}"></i>
                <span>${file.name}</span>
                <i class="ri-close-line remove-file" data-index="${index}"></i>
            `;
            
            fileListEl.appendChild(fileItem);
        });

        // Add events to remove buttons
        document.querySelectorAll('.remove-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.getAttribute('data-index'));
                removeFile(idx);
            });
        });

        // Enable/Disable analyze button
        analyzeBtn.disabled = selectedFiles.length === 0;
    }

    // Analyze Action
    analyzeBtn.addEventListener('click', async () => {
        if (selectedFiles.length === 0) return;

        // UI State: Show loading
        uploadSection.classList.add('hidden');
        loadingOverlay.classList.remove('hidden');

        // Prepare FormData
        const formData = new FormData();
        selectedFiles.forEach(file => {
            formData.append('files', file);
        });
        
        if (jobDescription.value.trim() !== '') {
            formData.append('job_description', jobDescription.value.trim());
        }

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            const data = await response.json();
            
            // Render Results
            renderResults(data.results);
            
            // UI State: Show results
            loadingOverlay.classList.add('hidden');
            resultsSection.classList.remove('hidden');
            
        } catch (error) {
            console.error('Analysis error:', error);
            alert('An error occurred during analysis. Please try again.');
            
            // Reset UI
            loadingOverlay.classList.add('hidden');
            uploadSection.classList.remove('hidden');
        }
    });

    // Reset Action
    resetBtn.addEventListener('click', () => {
        selectedFiles = [];
        updateFileUI();
        fileInput.value = '';
        jobDescription.value = '';
        
        resultsSection.classList.add('hidden');
        uploadSection.classList.remove('hidden');
    });

    // Helper: Render Results Table
    function renderResults(results) {
        resultsBody.innerHTML = '';
        
        results.forEach((candidate, index) => {
            const tr = document.createElement('tr');
            
            // Score styling
            let scoreClass = 'score-poor';
            if (candidate.score >= 80) scoreClass = 'score-excellent';
            else if (candidate.score >= 60) scoreClass = 'score-good';

            // Limit skills to 4 for the table
            const displaySkills = candidate.skills.slice(0, 4);
            const extraSkillsCount = Math.max(0, candidate.skills.length - 4);
            
            let skillsHtml = displaySkills.map(skill => `<span class="skill-tag">${skill}</span>`).join('');
            if (extraSkillsCount > 0) {
                skillsHtml += `<span class="skill-tag">+${extraSkillsCount} more</span>`;
            }

            tr.innerHTML = `
                <td>#${index + 1}</td>
                <td>
                    <div style="font-weight: 600; color: white;">${candidate.candidate_name}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${candidate.filename || 'Unknown file'}</div>
                </td>
                <td><span class="score-badge ${scoreClass}">${candidate.score}/100</span></td>
                <td>${candidate.years_of_experience} yrs</td>
                <td><div style="max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${candidate.education}">${candidate.education}</div></td>
                <td><div class="skill-tags">${skillsHtml}</div></td>
                <td><button class="action-btn" onclick="alert('Strengths: ${candidate.strengths.replace(/'/g, "\\'")}\\nWeaknesses: ${candidate.weaknesses.replace(/'/g, "\\'")}')">Details</button></td>
            `;
            
            resultsBody.appendChild(tr);
        });
    }
});
