<?php

	$this->z->admin->checkAnyRole();

	$this->requireModule('gallery');

	$onBeforeUpdate = function($z, $form, $data) {
		$form->inserting = ($data->ival('gallery_id') <= 0);
	};

	$onAfterUpdate = function($z, $form, $data, $oldData) {
		$id = $data->getId();
		$this->z->gallery->updateGalleryTotalImages($id);
		if ($form->suppress_return && $form->inserting) {
			$z->core->redirect('admin/default/default/gallery/edit/' . $id . '?r=' . $form->ret);
		}
	};

	$this->renderAdminForm(
		'GalleryModel',
		[
			[
				'name' => 'gallery_name',
				'label' => 'Name',
				'type' => 'text'
			],
			[
				'name' => 'gallery_id',
				'label' => 'Gallery',
				'type' => 'gallery'
			]
		],
		$onBeforeUpdate,
		$onAfterUpdate
	);
