import { useState } from 'react';

export function NamedSlotCard({ id, myHeader, myFooter, children: _children, ...rest }) {
	const extraKeys = Object.keys(rest).sort().join(',');
	return (
		<div id={id} data-extra-keys={extraKeys}>
			<div className="slot-header">{myHeader ?? 'missing'}</div>
			<div className="slot-footer">{myFooter ?? 'missing'}</div>
		</div>
	);
}

export function ConditionalNamedSlot({ id, extraInfo }) {
	const [open, setOpen] = useState(false);
	return (
		<div id={id}>
			<button type="button" onClick={() => setOpen(true)}>
				Show
			</button>
			<div className="slot-body">{open ? (extraInfo ?? 'missing') : 'closed'}</div>
		</div>
	);
}
