New enquiry from the Seashellter website

Name: {!! $enquiry->name !!}
Email: {!! $enquiry->email !!}
Organisation: {!! $enquiry->organisation ?: 'Not given' !!}
Field: {!! $enquiry->field->getLabel() !!}

{!! $enquiry->message !!}

Reply to this email to answer them directly.
