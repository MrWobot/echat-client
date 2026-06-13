import SelectionField from '../SelectionField';
import './RoomSelectionField.scss';
export default class RoomSelectionField extends SelectionField{
	constructor({model}){
		super({model, placeholder:'Search room',
			getSelectedText:(model)=>model?model.name:''});
		this._element.classList.add('room-selection-field');
	}
}