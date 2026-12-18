class GalleryAdmin {

	uploadForm;

	uploadInput;

	uploadLabel;

	originalUploadLabelText;

	uploadsQueued = [];

	failedUploads = 0;

	preventDefaults(e) {
		e.preventDefault();
		e.stopPropagation();
		return false;
	}

	init() {
		this.uploadForm = document.getElementById("image_form");
		if (this.uploadForm === null) {
			console.warn("Gallery admin not initialized: could not find image_form");
			return;
		}

		this.uploadLabel = this.uploadForm.querySelector("label[for='gallery_image_file']");
		if (this.uploadLabel === null) {
			console.warn("Gallery admin not initialized: could not find label for gallery_image_file");
			return;
		}

		this.originalUploadLabelText = this.uploadLabel.innerText;

		this.uploadInput = document.getElementById("gallery_image_file");
		if (this.uploadInput === null) {
			console.warn("Gallery admin not initialized: could not find file input");
			return;
		}

		this.uploadInput.addEventListener(
			'change',
			(e) => {
				this.uploadForm.submit();
				return this.preventDefaults(e);
			}
		);

		const dropArea = document.querySelector('.gallery-admin-wrapper');
		if (dropArea) {
			const events = ['dragenter', 'dragover', 'dragleave'];
			events.forEach(eventName => dropArea.addEventListener(eventName, (e) => this.preventDefaults(e), false));
			dropArea.addEventListener('drop', (e) => this.handleDrop(e), false);
		}
	}

	updateUploadLabel() {
		if (this.uploadsQueued.length === 0) {
			this.uploadInput.removeAttribute('disabled');
			this.uploadLabel.innerText = this.originalUploadLabelText;
			return;
		}
		this.uploadInput.setAttribute('disabled', 'disabled');
		this.uploadLabel.innerText = `Zbývá k nahrání: ${this.uploadsQueued.length}`;
	}

	processUploadQueue() {
		this.updateUploadLabel();

		if (this.uploadsQueued.length === 0) {
			if (this.failedUploads > 0) {
				console.error(`${this.failedUploads} image uploads failed`);
				this.failedUploads = 0;
			}
			document.location = document.location;
			return;
		}

		const file = this.uploadsQueued.shift();
		const url = document.location;
		const formData = new FormData();

		formData.append('image_file', file);

		fetch(
			url,
			{
				method: 'POST',
				body: formData
			}
		).catch(
			(e) => {
				console.warn(`Image upload failed: ${file.name}`, e);
				this.failedUploads++;
			}
		).finally(() => this.processUploadQueue());
	}

	uploadSingleFile(file) {
		this.uploadsQueued.push(file);
		this.processUploadQueue();
	}

	uploadMultipleFiles(files) {
		this.uploadsQueued.push(...files);
		this.processUploadQueue();
	}

	handleDrop(e) {
		const dt = e.dataTransfer;
		const files = dt.files;
		this.uploadMultipleFiles([...files]);
		return this.preventDefaults(e);
	}
}

window.addEventListener(
	'DOMContentLoaded',
	() => {
		const galleryAdmin = new GalleryAdmin();
		galleryAdmin.init();
	}
);
