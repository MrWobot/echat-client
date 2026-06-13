import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import './NewLatestButtons.scss';
export default function buildNewLatestHandling({self, model}){
	const element = self._element;
	element.classList.add('has-new-latest');
	PropertyBindingFactory.standard(self, model, 'newMessageFurtherDown', 
	(value)=>{
		_addElseRemoveClass(value, 'has-new-messages', element);
	});
	PropertyBindingFactory.standard(self, model, 'isAtEnd',
	(value)=>{
		_addElseRemoveClass(!value, 'is-not-at-end', element);
	});
}