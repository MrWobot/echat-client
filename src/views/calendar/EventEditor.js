import GenericPopupMenu from '../../components/GenericPopupMenu';
import './EventEditor.scss';
export default class EventsEditor extends GenericPopupMenu{
	constructor({model}){
			super({
				model, 
				className:'events-editor', 
				title:'', 
				hideOnClickedOff:true, 
				propertyNameVisible:'visible',
				hasBlocker:true
			});
	}
}