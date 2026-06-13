import i from '../ui_core/i';
import E from '../ui_core/E';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import DateTimeHelper from '../core/DateTimeHelper';
import ScheduledMaintenance from '../messages/ScheduledMaintenance';
import isNullOrUndefined from '../core/isNullOrUndefined';
import './ScheduledMaintenanceDialog.css';
var _instance;
export default class ScheduledMaintenanceDialog{
    constructor({whatWeAreDoing, whyWeAreDoingIt, stopAcceptingNewAt, beBackBy}) {
		const disposes = [];
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		
		this._element = E.div('scheduled-maintenance-dialog');
		
		const siteName = window['siteName'];
		
		const buttonClose = _createImageHoverButton(i('CloseThickWhite'), i('CloseThickWhite'), ['close-button'], this.dispose, disposes);
		this._element.appendChild(buttonClose);
		
		const titleElement = E.div('title');
		const offlineAtDate = new Date(stopAcceptingNewAt);
		var offlineAtString = DateTimeHelper.getTimeStringFromDate(offlineAtDate);
		if(!DateTimeHelper.isToday(offlineAtDate))
			offlineAtString+=` ${DateTimeHelper.getDateStringWithNumbersFromDate(offlineAtDate)}`;
		titleElement.innerHTML = `${siteName?siteName:window.location.host} will go offline at <span class="time">${offlineAtString}</span> for scheduled maintenance!`;
		this._element.appendChild(titleElement);
		const beBackByElement = E.div('be-back-by');
		const beBackByDate = new Date(beBackBy);
		var beBackByString = DateTimeHelper.getTimeStringFromDate(beBackByDate);
		if(!DateTimeHelper.isToday(beBackByDate))
			beBackByString+=` ${DateTimeHelper.getDateStringWithNumbersFromDate(beBackByDate)}`;
		beBackByElement.innerHTML=`It will be back by <span class="time">${beBackByString}</span>`;
		this._element.appendChild(beBackByElement);
		
		const keyValueIfHas = (className, key, value)=>{
			if(isNullOrUndefined(whatWeAreDoing)||(whatWeAreDoing.length<1))return;
			const element = E.div(className);
			element.classList.add('key-value');
			const keyElement = E.span('key');
			keyElement.innerHTML = key;
			element.appendChild(keyElement);
			const valueElement = E.span('value');
			valueElement.innerHTML = value;
			element.appendChild(valueElement);
			this._element.appendChild(element);
		};
		
		keyValueIfHas('what-we-are-doing', '<span class="underline">What</span> we are doing?', whatWeAreDoing);
		keyValueIfHas('what-we-are-doing', '<span class="underline">Why</span>?', whatWeAreDoing);
		
		const sorryElement = E.div('sorry');
		sorryElement.innerHTML = 'Sorry for the inconvenience!';
		this._element.appendChild(sorryElement);
		
		const fromElement = E.div('from');
		fromElement.innerHTML = 'The development team';
		this._element.appendChild(fromElement);
		
		
		document.body.appendChild(this._element);
	}
	dispose(){
		this._disposes.forEach(d=>d());
		if(document.body.contains(this._element))
			document.body.removeChild(this._element);
	}
	static get instance(){
		return _instance;
	}
	static show(scheduledMaintenance){
		if(_instance)_instance.dispose();
		if(isNullOrUndefined(scheduledMaintenance))return;
		_instance = new ScheduledMaintenanceDialog(scheduledMaintenance);
	}
}
/*
setTimeout(()=>{
ScheduledMaintenanceDialog.show({
	startWarningClientsAt:1699735130097,
	stopAcceptingNewAt:1699735230097,
	goOfflineAt:1699735430097,
	beBackBy:1699736030097,
	whatWeAreDoing:'we are bla bla bla bla bla',
	whyWeAreDoingIt:'because bla bla bla bla '
});*/