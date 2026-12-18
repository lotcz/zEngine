<?php

require_once __DIR__ . '/../models/gallery.m.php';
require_once __DIR__ . '/../models/image.m.php';

/**
* Module that handles image galleries.
*/
class galleryModule extends zModule {

	public array $depends_on = ['db', 'images'];

	function onEnabled() {
		$this->requireConfig();

		$this->z->core->includeJS('resources/gallery/gallery-admin.js', 'admin.bottom');
		$this->z->core->includeCSS('resources/gallery/gallery-admin.css', 'admin.head');
		$this->z->core->includeJS('resources/gallery/gallery-viewer.js', 'bottom');
		$this->z->core->includeCSS('resources/gallery/gallery.css', 'head');
	}

	function loadGalleries() {
		return GalleryModel::select(
			$this->z->db,
			'gallery',
			null,
			'gallery_id desc'
		);
	}

	function loadGallery(int $gallery_id) {
		$gallery = new GalleryModel($this->z->db);
		$gallery->loadById($gallery_id);
		return $gallery->is_loaded ? $gallery : null;
	}

	function createGallery(string $name = '') {
		$gallery = new GalleryModel($this->z->db);
		$gallery->set('gallery_name', $name);
		$gallery->save();
		return $gallery;
	}

	private function saveImageInternal(int $gallery_id, string $image_path) {
		$image = new ImageModel($this->z->db);
		$image->set('image_gallery_id', $gallery_id);
		$image->set('image_path', $image_path);
		$photoTaken = $this->z->images->getExifPhotoTaken($image_path);
		if (!empty($photoTaken)) {
			$image->set('image_photo_taken', z::mysqlTimestamp($photoTaken));
		}
		$image->save();
		return $image;
	}

	function uploadImage(int $gallery_id, string $image_field_name) {
		$upload_result = $this->z->images->uploadImage($image_field_name);
		if (empty($upload_result)) {
			return null;
		}

		if (is_array($upload_result)) {
			$results = [];
			foreach ($upload_result as $image_path) {
				if (is_string($image_path)) {
					$results[] = $this->saveImageInternal($gallery_id, $image_path);
				}
			}
			return $results;
		}

		return $this->saveImageInternal($gallery_id, $upload_result);
	}

	private function deleteImageInternal(ImageModel $image) {
		$this->z->images->deleteImage($image->val('image_path'));
		$image->delete();
	}

	function deleteImage(int $image_id) {
		$image = new ImageModel($this->z->db, $image_id);
		$this->deleteImageInternal($image);
	}

	function deleteGallery(int $gallery_id) {
		$images = $this->loadGalleryImages($gallery_id);
		foreach ($images as $image) {
			$this->deleteImageInternal($image);
		}
		GalleryModel::deleteById($this->z->db, $gallery_id);
	}

	function loadGalleryImages(int $gallery_id) {
		return ImageModel::select(
			$this->z->db,
			'view_images',
			'image_gallery_id = ?',
			'image_photo_taken, image_created',
			null,
			[$gallery_id],
			[PDO::PARAM_INT]
		);
	}

	function updateGalleryTotalImages(int $gallery_id) {
		$gallery = $this->loadGallery($gallery_id);
		if (empty($gallery)) return;
		$count = $this->z->db->getRecordCount(
			'image',
			'image_gallery_id = ?',
			[$gallery_id],
			[PDO::PARAM_INT]
		);
		$gallery->set('gallery_total_images', $count);
		$gallery->save();
	}

	function loadRandomImages(int $count = 1, ?int $gallery_id = null) {
		$where = null;
		$bindings = [];
		$types = [];
		if ($gallery_id !== null) {
			$where = 'image_gallery_id = ?';
			$bindings[] = $gallery_id;
			$types[] = PDO::PARAM_INT;
		}
		return ImageModel::select(
			$this->z->db,
			'view_images',
			$where,
			'RAND()',
			$count,
			$bindings,
			$types
		);
	}

	function renderGalleryForm(int $gallery_id) {
		$this->z->core->renderPartialView('gallery-form', ['gallery_id' => $gallery_id]);
	}

	function renderImages(
		array $images,
		string $thumbnail_format = 'thumb',
		string $full_format = 'view',
		bool $show_detail_info = false,
		bool $show_preview_info = false
	) {
		$this->z->core->renderPartialView(
			'gallery-thumbnails',
			[
				'images' => $images,
				'thumbnail_format' => $thumbnail_format,
				'full_format' => $full_format,
				'show_detail_info' => $show_detail_info,
				'show_preview_info' => $show_preview_info
			]
		);
	}

	function renderGallery(
		int $gallery_id,
		string $thumbnail_format = 'thumb',
		string $full_format = 'view',
		bool $show_detail_info = false,
		bool $show_preview_info = false
	) {
		$images = $this->loadGalleryImages($gallery_id);
		$this->renderImages($images, $thumbnail_format, $full_format, $show_detail_info, $show_preview_info);
	}

	function renderRandomImages(
		int $count = 1,
		string $thumbnail_format = 'thumb',
		string $full_format = 'view',
		bool $show_detail_info = false,
		bool $show_preview_info = false,
		?int $gallery_id = null
	) {
		$images = $this->loadRandomImages($count, $gallery_id);
		$this->renderImages($images, $thumbnail_format, $full_format, $show_detail_info, $show_preview_info);
	}

}
