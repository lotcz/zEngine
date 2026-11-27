<?php

	if (!z::isPost()) {
		throw new Exception('Post method only!');
	}

	$user = $this->z->auth->obtainAuthenticatedUser();
	$this->setData('json', $user->getJson());
