class GalleryAdmin {

	preventDefaults(e) {
		e.preventDefault();
		e.stopPropagation();
		return false;
	}

	init() {
		const fileInput = document.getElementById('gallery_image_file');
		if (fileInput) {
			fileInput.addEventListener(
				'change',
				(e) => {
					document.forms[0].submit();
					return this.preventDefaults(e);
				}
			);
		}

		const dropArea = document.querySelector('.gallery-admin-wrapper');
		if (dropArea) {
			const events = ['dragenter', 'dragover', 'dragleave'];
			events.forEach(eventName => dropArea.addEventListener(eventName, (e) => this.preventDefaults(e), false));
			dropArea.addEventListener('drop', (e) => this.handleDrop(e), false);
		}
	}

	handleFileUpload(file) {
		const url = document.location;
		const formData = new FormData();

		formData.append('image_file', file);

		return fetch(
			url,
			{
				method: 'POST',
				body: formData
			}
		).catch(
			(e) => {
				console.error("Image upload failed.", e);
			}
		);
	}

	uploadSingleFile(file) {
		this.handleFileUpload(file)
		.then(
			() => {
				document.location = document.location;
			}
		);
	}

	uploadMultipleFiles(files) {
		Promise.all(
			files.map(async (file) => this.handleFileUpload(file))
		)
		.then(
			() => {
				document.location = document.location;
			}
		)
		.catch(
			(e) => {
				console.error("Image upload failed.", e);
			}
		);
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
