<?php

/**
 * Module that handles ICS calendar format.
 */
class IcsModule extends zModule {

	/** Escape text values per RFC 5545. */
	private function icsEscape(string $text): string {
		return str_replace(
			["\\", ";", ",", "\r\n", "\n", "\r"],
			["\\\\", "\\;", "\\,", "\\n", "\\n", "\\n"],
			$text
		);
	}

	/** Fold lines longer than 75 octets (RFC 5545), without splitting UTF-8 characters. */
	private function icsFold(string $line): string {
		$out = '';
		$limit = 75;
		while (strlen($line) > $limit) {
			$chunk = mb_strcut($line, 0, $limit, 'UTF-8');
			$out .= $chunk . "\r\n ";
			$line = substr($line, strlen($chunk));
			$limit = 74; // continuation lines start with a space
		}
		return $out . $line;
	}

	/** Format a Unix timestamp as UTC iCalendar date-time, e.g. 20261215T140000Z */
	private function icsDate(int $timestamp): string {
		return gmdate('Ymd\THis\Z', $timestamp);
	}

	/**
	 * Build the ICS file content.
	 *
	 * Each event is an array with:
	 *   title (string), start (int timestamp), end (int timestamp),
	 *   description?, location?, url?, organizer_email?, organizer_name?,
	 *   all_day? (bool), uid?, alarm_minutes? (int, reminder before start)
	 */
	public function generateIcsContent(
		string $calendarName,
		?string $uid,
		bool $allDay,
		int $eventStart,
		int $eventEnd,
		string $title,
		?string $description,
		?string $location,
		?float $latitude,
		?float $longitude,
		?string $url
	): string {
		$lines = [
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			'PRODID:-//Example//My PHP Calendar//EN',
			'CALSCALE:GREGORIAN',
			'METHOD:PUBLISH',
			'X-WR-CALNAME:' . $this->icsEscape($calendarName),
		];

		$uid = $uid ?? (bin2hex(random_bytes(8)) . '@example.com');

		$lines[] = 'BEGIN:VEVENT';
		$lines[] = 'UID:' . $uid;
		$lines[] = 'DTSTAMP:' . $this->icsDate(time());

		if (!empty($allDay)) {
			// All-day: DATE values; DTEND is the day AFTER the last day
			$lines[] = 'DTSTART;VALUE=DATE:' . gmdate('Ymd', $eventStart);
			$lines[] = 'DTEND;VALUE=DATE:' . gmdate('Ymd', $eventEnd);
		} else {
			$lines[] = 'DTSTART:' . $this->icsDate($eventStart);
			$lines[] = 'DTEND:' . $this->icsDate($eventEnd);
		}

		$lines[] = 'SUMMARY:' . $this->icsEscape($title);

		if (!empty($description)) {
			$lines[] = 'DESCRIPTION:' . $this->icsEscape($description);
		}
		if (!empty($location)) {
			$lines[] = 'LOCATION:' . $this->icsEscape($location);
		}
		if (isset($latitude, $longitude)) {
			// GEO uses a semicolon between values (must NOT be escaped).
			// number_format avoids locale issues (e.g. decimal comma).
			$lat = number_format($latitude, 6, '.', '');
			$lon = number_format($longitude, 6, '.', '');
			$lines[] = 'GEO:' . $lat . ';' . $lon;

			// Apple Calendar ignores GEO alone; this shows a map pin there.
			$lines[] = 'X-APPLE-STRUCTURED-LOCATION;VALUE=URI;X-ADDRESS="' . str_replace('"', '', $location ?? '')
				. '";X-TITLE="' . str_replace('"', '', $location ?? $title)
				. '":geo:' . $lat . ',' . $lon;
		}
		if (!empty($url)) {
			$lines[] = 'URL:' . $url;
		}

		$lines[] = 'STATUS:CONFIRMED';
		$lines[] = 'END:VEVENT';
		$lines[] = 'END:VCALENDAR';

		// Fold long lines and join with CRLF (required by the spec)
		return implode("\r\n", array_map(fn ($line) => $this->icsFold($line), $lines)) . "\r\n";
	}

}
