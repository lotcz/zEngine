<?php

	if (!z::isGet()) {
		throw new Exception('Get method only!');
	}

	$json = $this->z->auth->isAuth() ? $this->z->auth->user->getJson() : null;
	$this->setData('json', $json);
