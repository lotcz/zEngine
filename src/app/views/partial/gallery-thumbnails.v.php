<div class="gallery-thumbnails">
	<?php
		foreach ($images as $image) {
			?>
				<div
					class="gallery-thumbnail"
					data-gallery-image-url="<?=$this->z->images->getImageUrl($image->val('image_path'), $full_format) ?>"
					data-gallery-detail-name="<?=$image->val('gallery_name')?>"
					data-gallery-detail-photo-taken="<?=$this->formatDatetime($image->val('image_photo_taken')) ?>"
					data-gallery-show-detail-info="<?=$show_detail_info ? 'true' : 'false' ?>"
					data-gallery-show-preview-info="<?=$show_preview_info ? 'true' : 'false' ?>"
				><?php
					$this->z->images->renderImage($image->val('image_path'), $thumbnail_format);
					$this->z->images->prepareImage($image->val('image_path'), $full_format);
				?></div>
			<?php
		}
	?>
</div>
