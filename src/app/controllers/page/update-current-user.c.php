<?php

	if (!z::isPut()) {
		throw new Exception('Put method only!');
	}

	$name = z::get('name');
	//$email = z::get('email');
	//$phone = z::get('phone');

	$user = $this->z->auth->obtainAuthenticatedUser();

	/**
	if ($this->z->auth->emailTaken($email)) {
		$json = (object)[
			'result' => null,
			'message' => $this->t('Emailovou adresu již používá jiný uživatel!')
		];
		http_response_code(401);
		$this->setData('json', $json);
		return;
	}
	*/

	$user->set('user_name', $name);
	//$user->set('user_email', $email);
	//$user->set('user_phone', $phone);

	$user->save();

	$this->setData('json', $user->getJson());
