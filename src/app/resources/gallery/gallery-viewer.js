/**
	USAGE:

	<div class="gallery-thumbnails">
		<div class="gallery-thumbnail" data-gallery-image-url="view/20200320-103345.jpg">
			<img src="thumb/20200320-103345.jpg">
		</div>
		...
	</div>
*/

class ViewerElement {

	container = null;

	img = null;

	detailInfoBox = null;

	zoomAmountBox = null;

}

class GalleryViewer {

	viewer = null;

	images = [];
	
	current_image = null;
	
	scale = 1;
	
	offset_x = 0;
	
	offset_y = 0;
	
	drag_active = false;
	
	drag_start_x = 0;
	
	drag_start_y = 0;

	init() {
		const images = document.querySelectorAll('.gallery-thumbnail');
		images.forEach(
			(thumb) => {
				this.images.push(thumb);
				thumb.addEventListener('click', () => this.showImage(thumb));
				thumb.addEventListener('mouseover', () => this.previewMouseOverEvnt(thumb));
				thumb.addEventListener('mouseout', () => this.previewMouseOutEvnt(thumb));
				thumb.addEventListener('dragstart', (e) => this.emptyEvnt(e));
			}
		);
	}

	emptyEvnt(e) {
		e.stopPropagation();
		e.preventDefault();
		return false;
	}

	buildImageInfoElement(thumb, parent) {
		const galleryName = thumb.dataset.galleryDetailName;
		const photoTaken = thumb.dataset.galleryDetailPhotoTaken;
		const info = z.createElement(parent,'div', 'image-info');
		if (galleryName) z.createElement(info,'div', 'info strong', galleryName);
		if (photoTaken) z.createElement(info,'div', 'info', photoTaken);
		return info;
	}

	obtainPreviewImageInfoElement(thumb, parent) {
		const el = parent.querySelector('.image-info');
		if (el) return el;
		return this.buildImageInfoElement(thumb, parent);
	}

	previewMouseOverEvnt(thumb) {
		const show_preview_info = thumb.dataset.galleryShowPreviewInfo === 'true';
		if (!show_preview_info) return;
		const el = this.obtainPreviewImageInfoElement(thumb, thumb);
		z.show(el);
	}

	previewMouseOutEvnt(thumb) {
		const el = thumb.querySelector('.image-info');
		z.hide(el);
	}

	prevEvnt(e) {
		this.prevImage();
		this.emptyEvnt(e);
	}

	nextEvnt(e) {
		this.nextImage();
		this.emptyEvnt(e);
	}

	closeEvnt(e) {
		this.hideViewer();
		this.emptyEvnt(e);
	}

	zoomInEvnt(e) {
		this.zoom(0.2);
		this.emptyEvnt(e);
	}

	zoomOutEvnt(e) {
		this.zoom(-0.2);
		this.emptyEvnt(e);
	}

	zoomResetEvnt(e) {
		this.resetZoom();
		this.emptyEvnt(e);
	}

	zoomEvnt(e) {
		this.zoom(e.deltaY > 0 ? -0.2 : 0.2);
		this.emptyEvnt(e);
	}

	mouseDownEvnt(e) {
		this.drag_active = true;
		this.drag_start_x = e.pageX;
		this.drag_start_y = e.pageY;
		this.emptyEvnt(e);
	}

	touchDownEvnt(e) {
		if (this.scale == 1) {
			this.nextEvnt(e);
		} else {
			const touchobj = e.changedTouches[0];
			if (touchobj) {
				this.drag_active = true;
				this.drag_start_x = touchobj.pageX;
				this.drag_start_y = touchobj.pageY;
			}
			this.emptyEvnt(e);
		}
	}

	mouseUpEvnt(e) {
		this.drag_active = false;
		this.emptyEvnt(e);
	}

	mouseMoveEvnt(e) {
		if (this.drag_active) {
			this.zoom(
				0,
				e.pageX - this.drag_start_x,
				e.pageY - this.drag_start_y
			);
			this.drag_start_x = e.pageX;
			this.drag_start_y = e.pageY;
		}
		this.emptyEvnt(e);
	}

	touchMoveEvnt(e) {
		if (this.drag_active) {
			const touchobj = e.changedTouches[0];
			this.zoom(
				0,
				touchobj.pageX - this.drag_start_x,
				touchobj.pageY - this.drag_start_y
			);
			this.drag_start_x = touchobj.pageX;
			this.drag_start_y = touchobj.pageY;
		}
		this.emptyEvnt(e);
	}

	mouseOutEvnt(e) {
		this.drag_active = false;
	}

	imageLoadedEvnt() {
		this.imageLoaded();
	}

	buildViewer() {
		const viewer = z.createElement(document.body, 'div');
		viewer.setAttribute('z-original-display', 'flex');
		viewer.style.display = 'flex';
		viewer.setAttribute('id', 'gallery_viewer');
		viewer.addEventListener('click', (e) => this.closeEvnt(e));
		viewer.addEventListener('wheel', (e) => this.zoomEvnt(e));
		viewer.addEventListener('mouseout', (e) => this.mouseOutEvnt(e));

		const zoomInfo = z.createElement(viewer, 'div', 'zoom-info controls');
		const zoomOutBtn = z.createElement(zoomInfo, 'div', 'gallery-btn zoom-out-btn', null, (e) => this.zoomOutEvnt(e));
		zoomOutBtn.addEventListener('touchstart', (e) => this.zoomOutEvnt(e));
		const zoomAmount = z.createElement(zoomInfo, 'div', 'zoom-amount', '100%', (e) => this.zoomResetEvnt(e));
		zoomAmount.addEventListener('touchstart', (e) => this.zoomResetEvnt(e));
		const zoomInBtn = z.createElement(zoomInfo, 'div', 'gallery-btn zoom-in-btn', null, (e) => this.zoomInEvnt(e));
		zoomInBtn.addEventListener('touchstart', (e) => this.zoomInEvnt(e));

		const closeBtn = z.createElement(viewer, 'div', 'gallery-btn close-btn controls', null, (e) => this.closeEvnt(e));
		closeBtn.addEventListener('touchstart', (e) => this.closeEvnt(e));

		const arrows = z.createElement(viewer, 'div', 'arrows controls');
		const prevBtn = z.createElement(arrows, 'div', 'gallery-btn prev-btn', null, (e) => this.prevEvnt(e));
		prevBtn.addEventListener('touchstart', (e) => this.prevEvnt(e));
		const nextBtn = z.createElement(arrows, 'div', 'gallery-btn next-btn', null, (e) => this.nextEvnt(e));
		nextBtn.addEventListener('touchstart', (e) => this.nextEvnt(e));

		const info = z.createElement(viewer, 'div', 'info-box');

		z.createElement(viewer, 'div', 'loading', 'Loading...');

		const img = z.createElement(viewer, 'img');
		img.addEventListener('click', (e) => {
			if (this.scale == 1) {
				this.nextEvnt(e);
			} else {
				this.emptyEvnt(e);
			}
		});
		img.addEventListener('load', (e) => this.imageLoadedEvnt(e));
		img.addEventListener('mousedown', (e) => this.mouseDownEvnt(e));
		img.addEventListener('touchstart', (e) => this.touchDownEvnt(e));
		img.addEventListener('mouseup', (e) => this.mouseUpEvnt(e));
		img.addEventListener('touchend', (e) => this.mouseUpEvnt(e));
		img.addEventListener('mousemove', (e) => this.mouseMoveEvnt(e));
		img.addEventListener('touchmove', (e) => this.touchMoveEvnt(e));

		const element = new ViewerElement();
		element.container = viewer;
		element.img = img;
		element.detailInfoBox = info;
		element.zoomAmountBox = zoomAmount;

		return element;
	}

	obtainViewer() {
		if (!this.viewer) {
			this.viewer = this.buildViewer();
		}
		return this.viewer;
	}

	startLoading() {
		z.addClass(this.obtainViewer().container, 'is-loading');
	}

	imageLoaded() {
		z.removeClass(this.obtainViewer().container, 'is-loading');
	}

	hideViewer() {
		const viewer = this.obtainViewer();
		z.hide(viewer.container);
		z.enableScroll();
		window.removeEventListener('keydown', this.onKey);
	}

	showViewer() {
		const viewer = this.obtainViewer();
		z.show(viewer.container);
		z.disableScroll();
		window.addEventListener('keydown', this.onKey);
		return viewer;
	}

	showImage(thumb) {
		const viewer = this.showViewer();
		this.resetZoom();
		if (this.current_image === thumb || !thumb) return;
		this.current_image = thumb;
		const url = thumb.dataset.galleryImageUrl;
		this.startLoading();
		viewer.img.setAttribute('src', url);

		const showInfo = thumb.dataset.galleryShowDetailInfo === 'true';
		if (showInfo) {
			viewer.detailInfoBox.innerHTML = '';
			this.buildImageInfoElement(thumb, viewer.detailInfoBox);
			z.show(viewer.detailInfoBox);
		} else {
			z.hide(viewer.detailInfoBox);
		}

	}

	nextImage() {
		let i = this.images.indexOf(this.current_image);
		if (i >= (this.images.length - 1)) i = -1;
		this.showImage(this.images[i + 1]);
	}

	prevImage() {
		let i = this.images.indexOf(this.current_image);
		if (i <= 0) i = this.images.length;
		this.showImage(this.images[i - 1]);
	}

	zoom(scale = 0, x = 0, y = 0) {
		const viewer = this.obtainViewer();
		const img = viewer.img;
		const old = this.scale;
		const change = this.scale * scale;
		this.scale += change;
		this.scale = Math.max(0.5, Math.min(10, this.scale));
		this.offset_x += x;
		this.offset_y += y;
		// diminish offset while zooming out
		if (old > this.scale) {
			const portion = Math.abs(change / (old - 1));
			this.offset_x -= this.offset_x * portion;
			this.offset_y -= this.offset_y * portion;
		}
		// reset offset when not zoomed in
		if (this.scale <= 1) {
			this.offset_x = 0;
			this.offset_y = 0;
		}
		img.style.transform = `translate(${this.offset_x}px, ${this.offset_y}px) scale(${this.scale})`;
		viewer.zoomAmountBox.innerText = `${Math.round(this.scale * 100)}%`;
	}

	resetZoom() {
		this.scale = 1;
		this.offset_x = 0;
		this.offset_y = 0;
		this.drag_active = false;
		this.drag_start_x = 0;
		this.drag_start_y = 0;
		this.zoom();
	}

	onKey(e) {
		//console.log(e.keyCode);

		switch (e.keyCode) {
			case 37: // left
				this.prevImage();
				break;
			case 39: //right
				this.nextImage();
				break;
			case 27: //esc
				this.hideViewer();
				break;
		}
	}

}

window.addEventListener(
	'DOMContentLoaded', 
	() => {
		const gallery = new GalleryViewer();
		gallery.init();
	}
);
