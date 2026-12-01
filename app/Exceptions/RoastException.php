<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A friendly, user-facing failure: not a CV, a scanned PDF, the API being
 * down. The message is shown on the upload form as-is, so keep it kind and
 * never put CV text in it.
 */
class RoastException extends RuntimeException
{
    public static function scannedPdf(): self
    {
        return new self('We couldn’t find much text in that file. It might be a scanned image. Try a text-based PDF (one where you can select the words) or a DOCX.');
    }

    public static function unreadable(): self
    {
        return new self('We couldn’t open that file. Try saving it again as a PDF or DOCX.');
    }

    public static function notACv(): self
    {
        return new self('That doesn’t look like a CV. Upload your CV or resume and we’ll get cooking.');
    }

    public static function overheated(): self
    {
        return new self('The roaster is overheated. Give it a minute and try again.');
    }

    public static function confused(): self
    {
        return new self('Our roaster got its words in a twist. Please try again in a minute.');
    }

    public static function notConfigured(): self
    {
        return new self('The roaster isn’t switched on yet. Add ANTHROPIC_API_KEY to the .env file.');
    }
}
