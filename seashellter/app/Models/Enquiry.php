<?php

namespace App\Models;

use App\Enums\EnquiryField;
use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    protected $fillable = ['name', 'email', 'organisation', 'field', 'message', 'read_at'];

    protected function casts(): array
    {
        return ['field' => EnquiryField::class, 'read_at' => 'datetime'];
    }
}
