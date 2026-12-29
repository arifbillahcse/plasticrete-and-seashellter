<?php

namespace App\Http\Requests;

use App\Enums\EnquiryField;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEnquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:190'],
            'organisation' => ['nullable', 'string', 'max:190'],
            'field' => ['required', Rule::enum(EnquiryField::class)],
            'message' => ['required', 'string', 'min:20', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Please enter your name.',
            'email.required' => 'Please enter your email so Pete can reply.',
            'email.email' => 'That email address doesn’t look right. Please check it.',
            'field.required' => 'Please choose the field closest to yours.',
            'message.required' => 'Please write a short message.',
            'message.min' => 'Please add a little more detail, at least 20 characters.',
        ];
    }

    /** The `website` input is hidden from people, so only bots fill it in. */
    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }
}
