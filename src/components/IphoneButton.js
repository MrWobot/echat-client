import i from '../ui_core/i';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import FilesRelayDialog from '../components/filesrelay/FilesRelayDialog';
import './MobileAppButton.css';
export default class IphoneButton{
	constructor(){
		this._handleClicked= this._handleClicked.bind(this);
		const disposes = [];
		this._element = _createImageHoverButton(i('Apple'), i('AppleSilver'), ['mobile-app-button', 'apple-button'], this._handleClicked, disposes);
	}
	get element(){
		return this._element;
	}
	_handleClicked(){
		FilesRelayDialog.show({
			options:[{text:'OK'}], 
			message:'Coming Soon! Sorry for the wait!', 
			title:'iPhone App'
		});
	}
}