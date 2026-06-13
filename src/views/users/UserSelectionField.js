import i from '../../ui_core/i';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import isNullOrUndefined  from '../../core/isNullOrUndefined';
import SelectionField from '../SelectionField';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import TextBox  from '../../tippler_ui/TextBox';
import Button  from '../../tippler_ui/Button';
import './UserSelectionField.scss';
export default class UserSelectionField extends SelectionField{
	constructor({model}){
		super({model, placeholder:'Search username',
			getSelectedText:(model)=>model?model.username:''});
		this._element.classList.add('user-selection-field');
	}
}