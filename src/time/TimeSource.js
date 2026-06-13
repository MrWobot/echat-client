import eventEnable from '../core/eventEnable';
export default class TimeSource{
	static get millisecondsUTC(){
		return TimeSource._millisecondsUTC;
	}
	static get millisecondsLocal(){
		return TimeSource._millisecondsLocal;
	}
	static get date(){
		return TimeSource._date;
	}
	static{
		eventEnable(this);
		const next = ()=>{
			const date = new Date();
			const millisecondsUTC = date.getTime()%86400000;
			const millisecondsLocal = ((date.getTime())-(date.getTimezoneOffset()*60000))%86400000;
			const dayChangedLocal = millisecondsLocal<TimeSource._millisecondsLocal;
			const dayChangedUTC = millisecondsUTC<TimeSource._millisecondsUTC;
			TimeSource._millisecondsUTC = millisecondsUTC;
			TimeSource._millisecondsLocal = millisecondsLocal;
			TimeSource._date = date;
			TimeSource.dispatchEvent({type:'tick', millisecondsUTC, millisecondsLocal, date});
			if(dayChangedLocal)
				TimeSource.dispatchEvent({type:'dayChangedLocal', millisecondsUTC, millisecondsLocal, date});
			if(dayChangedUTC)
				TimeSource.dispatchEvent({type:'dayChangedUTC', millisecondsUTC, millisecondsLocal, date});
		};
		setInterval(next, 10000);
		next();
	}
}